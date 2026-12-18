from __future__ import annotations

from collections.abc import Generator
from unittest.mock import AsyncMock, MagicMock, patch

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.nagare.api import DelugeSnapshot
from custom_components.nagare.const import DOMAIN

ENTRY_DATA = {
    "host": "192.168.1.4",
    "port": 8112,
    "password": "secret",
    "ssl": False,
    "verify_ssl": True,
}

TORRENTS = {
    "aaa": {
        "name": "ubuntu-24.04.1-desktop-amd64.iso",
        "state": "Downloading",
        "progress": 71.0,
        "total_wanted": 6_000_000_000,
        "total_done": 4_260_000_000,
        "download_payload_rate": 9_000_000,
        "upload_payload_rate": 0,
        "total_uploaded": 1_000_000,
        "all_time_download": 4_260_000_000,
        "queue": 0,
        "time_added": 30,
    },
    "bbb": {
        "name": "Big Buck Bunny",
        "state": "Seeding",
        "progress": 100.0,
        "total_wanted": 300_000_000,
        "total_done": 300_000_000,
        "upload_payload_rate": 1_200_000,
        "total_uploaded": 3_000_000_000,
        "all_time_download": 300_000_000,
        "ratio": 10.0,
        "queue": -1,
        "time_added": 20,
    },
    "ccc": {
        "name": "linuxmint-22-cinnamon-64bit.iso",
        "state": "Paused",
        "progress": 58.0,
        "total_wanted": 2_900_000_000,
        "total_done": 1_680_000_000,
        "total_uploaded": 0,
        "all_time_download": 1_680_000_000,
        "queue": -1,
        "time_added": 10,
    },
    "ddd": {
        "name": "openwrt-23.05-x86-64-generic",
        "state": "Error",
        "progress": 100.0,
        "total_wanted": 18_000_000,
        "message": "Files missing, force recheck",
        "queue": -1,
        "time_added": 5,
    },
}


def make_snapshot(torrents: dict | None = None) -> DelugeSnapshot:
    return DelugeSnapshot(
        torrents=TORRENTS if torrents is None else torrents,
        download_rate=9_000_000,
        upload_rate=1_200_000,
        free_space=412_000_000_000,
        connections=57,
        total_downloaded=135_000_000_000,
        total_uploaded=12_700_000_000_000,
    )


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    return


@pytest.fixture
def client() -> MagicMock:
    mock = MagicMock()
    mock.get_version = AsyncMock(return_value="2.1.1")
    mock.get_snapshot = AsyncMock(return_value=make_snapshot())
    mock.ensure_daemon_connection = AsyncMock()
    mock.pause_torrents = AsyncMock()
    mock.resume_torrents = AsyncMock()
    return mock


@pytest.fixture
def config_entry() -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Deluge (192.168.1.4)",
        data=ENTRY_DATA,
        unique_id=None,
    )


@pytest.fixture
async def frontend_stub(hass: HomeAssistant) -> Generator[None]:
    # The real frontend component needs the home-assistant-frontend package, which
    # the test harness does not ship; Nagare only uses it to register the card script.
    hass.config.components.add("frontend")
    await async_setup_component(hass, "http", {})
    await async_setup_component(hass, "websocket_api", {})
    with patch("custom_components.nagare.add_extra_js_url") as add_extra_js_url:
        yield add_extra_js_url


@pytest.fixture
async def setup_integration(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    client: MagicMock,
    frontend_stub: MagicMock,
) -> MockConfigEntry:
    config_entry.add_to_hass(hass)
    with patch("custom_components.nagare.DelugeClient", return_value=client):
        assert await hass.config_entries.async_setup(config_entry.entry_id)
        await hass.async_block_till_done()
    return config_entry
