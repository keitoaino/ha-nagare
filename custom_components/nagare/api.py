from __future__ import annotations

import asyncio
from dataclasses import dataclass
from typing import Any

import aiohttp

TORRENT_KEYS: list[str] = [
    "name",
    "state",
    "progress",
    "total_wanted",
    "total_done",
    "download_payload_rate",
    "upload_payload_rate",
    "eta",
    "num_seeds",
    "ratio",
    "total_uploaded",
    "all_time_download",
    "queue",
    "message",
    "time_added",
]

REQUEST_TIMEOUT = aiohttp.ClientTimeout(total=20)
# Deluge answers "Not authenticated" with this error code once the web session expires.
NOT_AUTHENTICATED_CODE = 1


class DelugeError(Exception):
    """The Web UI could not be reached or returned an error."""


class DelugeAuthError(DelugeError):
    """The Web UI rejected the password."""


class DelugeNoDaemonError(DelugeError):
    """The Web UI is not connected to a Deluge daemon and has none to connect to."""


@dataclass(slots=True)
class DelugeSnapshot:
    torrents: dict[str, dict[str, Any]]
    download_rate: float
    upload_rate: float
    free_space: int | None
    connections: int | None
    total_downloaded: int | None
    total_uploaded: int | None


class DelugeClient:
    def __init__(
        self,
        session: aiohttp.ClientSession,
        host: str,
        port: int,
        password: str,
        *,
        is_ssl: bool,
    ) -> None:
        self._session = session
        self._password = password
        self._url = f"{'https' if is_ssl else 'http'}://{host}:{port}/json"
        self._session_cookie: str | None = None
        self._request_id = 0
        self._login_lock = asyncio.Lock()

    async def _post(self, method: str, params: list[Any]) -> dict[str, Any]:
        self._request_id += 1
        # The session cookie is sent by hand: aiohttp's default cookie jar drops
        # cookies set by IP-address hosts, which is how most Web UIs are reached.
        headers = {"Accept": "application/json"}
        if self._session_cookie:
            headers["Cookie"] = f"_session_id={self._session_cookie}"
        try:
            async with self._session.post(
                self._url,
                json={"method": method, "params": params, "id": self._request_id},
                headers=headers,
                timeout=REQUEST_TIMEOUT,
            ) as response:
                response.raise_for_status()
                if cookie := response.cookies.get("_session_id"):
                    self._session_cookie = cookie.value
                return await response.json(content_type=None)
        except (aiohttp.ClientError, TimeoutError, ValueError) as error:
            raise DelugeError(f"Request {method} failed: {error}") from error

    async def _login(self) -> None:
        async with self._login_lock:
            self._session_cookie = None
            payload = await self._post("auth.login", [self._password])
            if payload.get("result") is not True:
                raise DelugeAuthError("The Web UI rejected the password")

    async def call(self, method: str, *params: Any) -> Any:
        if self._session_cookie is None:
            await self._login()
        payload = await self._post(method, list(params))
        error = payload.get("error")
        if error and error.get("code") == NOT_AUTHENTICATED_CODE:
            await self._login()
            payload = await self._post(method, list(params))
            error = payload.get("error")
        if error:
            if error.get("code") == NOT_AUTHENTICATED_CODE:
                raise DelugeAuthError(error.get("message", "Not authenticated"))
            raise DelugeError(f"{method}: {error.get('message', error)}")
        return payload.get("result")

    async def ensure_daemon_connection(self) -> None:
        if await self.call("web.connected"):
            return
        hosts = await self.call("web.get_hosts") or []
        if not hosts:
            raise DelugeNoDaemonError("The Web UI has no daemon configured")
        for host in hosts:
            host_id = host[0]
            status = await self.call("web.get_host_status", host_id)
            if status and status[1] in ("Online", "Connected"):
                await self.call("web.connect", host_id)
                if await self.call("web.connected"):
                    return
        raise DelugeNoDaemonError("No configured daemon is online")

    async def get_version(self) -> str | None:
        try:
            return await self.call("daemon.get_version")
        except DelugeAuthError:
            raise
        except DelugeError:
            return None

    async def get_snapshot(self) -> DelugeSnapshot:
        await self.ensure_daemon_connection()
        ui = await self.call("web.update_ui", TORRENT_KEYS, {})
        if not ui or not ui.get("connected", True):
            raise DelugeNoDaemonError("The Web UI lost its daemon connection")
        stats: dict[str, Any] = ui.get("stats") or {}
        try:
            totals = (
                await self.call("core.get_session_status", ["total_download", "total_upload"]) or {}
            )
        except DelugeAuthError:
            raise
        except DelugeError:
            totals = {}
        return DelugeSnapshot(
            torrents=ui.get("torrents") or {},
            download_rate=float(stats.get("download_rate", 0)),
            upload_rate=float(stats.get("upload_rate", 0)),
            free_space=stats.get("free_space"),
            # Open peer connections across all torrents.
            connections=stats.get("num_connections"),
            total_downloaded=totals.get("total_download"),
            total_uploaded=totals.get("total_upload"),
        )

    async def pause_torrents(self, torrent_ids: list[str]) -> None:
        if torrent_ids:
            await self.call("core.pause_torrents", torrent_ids)

    async def resume_torrents(self, torrent_ids: list[str]) -> None:
        if torrent_ids:
            await self.call("core.resume_torrents", torrent_ids)
