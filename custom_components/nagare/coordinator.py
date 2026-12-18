from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PORT, CONF_SCAN_INTERVAL
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, HomeAssistantError
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import DelugeAuthError, DelugeClient, DelugeError, DelugeSnapshot
from .const import (
    CONF_MAX_TORRENTS,
    DEFAULT_MAX_TORRENTS,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
)

_LOGGER = logging.getLogger(__name__)

type NagareConfigEntry = ConfigEntry[NagareCoordinator]

KIND_BY_STATE: dict[str, str] = {
    "Downloading": "downloading",
    "Seeding": "seeding",
    "Paused": "paused",
    "Queued": "queued",
    "Error": "error",
    "Checking": "checking",
    "Allocating": "checking",
    "Moving": "checking",
}
# Attention first: what needs a look, then what is moving, then waiting, then idle.
ATTENTION_ORDER: list[str] = ["error", "downloading", "checking", "queued", "seeding", "paused"]


def torrent_kind(torrent: dict[str, Any]) -> str:
    return KIND_BY_STATE.get(torrent.get("state", ""), "queued")


class NagareCoordinator(DataUpdateCoordinator[DelugeSnapshot]):
    config_entry: NagareConfigEntry

    def __init__(self, hass: HomeAssistant, entry: NagareConfigEntry, client: DelugeClient) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=DOMAIN,
            update_interval=timedelta(
                seconds=entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)
            ),
        )
        self.client = client
        self.version: str | None = None
        self.last_success_time: datetime | None = None

    @property
    def host(self) -> str:
        return f"{self.config_entry.data[CONF_HOST]}:{self.config_entry.data[CONF_PORT]}"

    @property
    def max_torrents(self) -> int:
        return int(self.config_entry.options.get(CONF_MAX_TORRENTS, DEFAULT_MAX_TORRENTS))

    async def _async_setup(self) -> None:
        try:
            self.version = await self.client.get_version()
        except DelugeAuthError as error:
            raise ConfigEntryAuthFailed(str(error)) from error

    async def _async_update_data(self) -> DelugeSnapshot:
        try:
            snapshot = await self.client.get_snapshot()
        except DelugeAuthError as error:
            raise ConfigEntryAuthFailed(str(error)) from error
        except DelugeError as error:
            raise UpdateFailed(str(error)) from error
        self.last_success_time = dt_util.utcnow()
        return snapshot

    def all_time_total(self, key: str) -> int | None:
        if not self.data:
            return None
        return sum(int(torrent.get(key) or 0) for torrent in self.data.torrents.values())

    def count(self, kind: str) -> int:
        if not self.data:
            return 0
        return sum(1 for torrent in self.data.torrents.values() if torrent_kind(torrent) == kind)

    def torrent_ids(self, kinds: set[str] | None = None) -> list[str]:
        if not self.data:
            return []
        return [
            torrent_id
            for torrent_id, torrent in self.data.torrents.items()
            if kinds is None or torrent_kind(torrent) in kinds
        ]

    async def async_pause(self, torrent_ids: list[str]) -> None:
        await self._run(self.client.pause_torrents(torrent_ids))

    async def async_resume(self, torrent_ids: list[str]) -> None:
        await self._run(self.client.resume_torrents(torrent_ids))

    async def _run(self, action: Any) -> None:
        try:
            await action
        except DelugeAuthError as error:
            self.config_entry.async_start_reauth(self.hass)
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="invalid_auth"
            ) from error
        except DelugeError as error:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="request_failed",
                translation_placeholders={"error": str(error)},
            ) from error
        await self.async_request_refresh()

    def card_payload(self) -> dict[str, Any]:
        last_update = self.last_success_time.isoformat() if self.last_success_time else None
        base: dict[str, Any] = {
            "available": self.last_update_success and self.data is not None,
            "host": self.config_entry.data[CONF_HOST],
            "last_update": last_update,
        }
        if not base["available"]:
            return base

        snapshot = self.data
        torrents = [
            {
                "id": torrent_id,
                "name": torrent.get("name", ""),
                "kind": torrent_kind(torrent),
                "progress": torrent.get("progress", 0),
                "size": torrent.get("total_wanted", 0),
                "done": torrent.get("total_done", 0),
                "download_rate": torrent.get("download_payload_rate", 0),
                "upload_rate": torrent.get("upload_payload_rate", 0),
                "eta": torrent.get("eta", 0),
                "seeds": torrent.get("num_seeds", 0),
                "ratio": torrent.get("ratio", 0),
                "uploaded": torrent.get("total_uploaded", 0),
                # Deluge's queue is zero-based and -1 when the torrent is not queued.
                "queue": torrent.get("queue", -1),
                "message": torrent.get("message", ""),
                "added": torrent.get("time_added", 0),
            }
            for torrent_id, torrent in snapshot.torrents.items()
        ]
        torrents.sort(
            key=lambda torrent: (ATTENTION_ORDER.index(torrent["kind"]), torrent["name"].lower())
        )
        counts = dict.fromkeys(ATTENTION_ORDER, 0)
        for torrent in torrents:
            counts[torrent["kind"]] += 1
        return base | {
            "download_rate": snapshot.download_rate,
            "upload_rate": snapshot.upload_rate,
            "connections": snapshot.connections,
            "counts": counts | {"all": len(torrents)},
            "torrents": torrents[: self.max_torrents],
        }
