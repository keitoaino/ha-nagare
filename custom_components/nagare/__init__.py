from __future__ import annotations

from pathlib import Path

import aiohttp
import voluptuous as vol

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import (
    CONF_HOST,
    CONF_PASSWORD,
    CONF_PORT,
    CONF_SSL,
    CONF_VERIFY_SSL,
    Platform,
)
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_create_clientsession
from homeassistant.helpers.typing import ConfigType

from .api import DelugeClient
from .const import (
    ATTR_DEVICE_ID,
    ATTR_TORRENT_IDS,
    CARD_URL,
    DOMAIN,
    SERVICE_PAUSE,
    SERVICE_RESUME,
    VERSION,
)
from .coordinator import NagareConfigEntry, NagareCoordinator
from .helpers import coordinator_for_device
from .websocket import async_register_websocket_commands

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.SENSOR,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

TORRENT_SERVICE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_DEVICE_ID): cv.string,
        vol.Required(ATTR_TORRENT_IDS): vol.All(cv.ensure_list, [cv.string]),
    }
)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                CARD_URL,
                str(Path(__file__).parent / "frontend" / "nagare-card.js"),
                cache_headers=True,
            )
        ]
    )
    # The version query busts browser caches after an update.
    add_extra_js_url(hass, f"{CARD_URL}?v={VERSION}")

    async_register_websocket_commands(hass)

    async def handle_pause(call: ServiceCall) -> None:
        coordinator = coordinator_for_device(hass, call.data[ATTR_DEVICE_ID])
        await coordinator.async_pause(call.data[ATTR_TORRENT_IDS])

    async def handle_resume(call: ServiceCall) -> None:
        coordinator = coordinator_for_device(hass, call.data[ATTR_DEVICE_ID])
        await coordinator.async_resume(call.data[ATTR_TORRENT_IDS])

    hass.services.async_register(DOMAIN, SERVICE_PAUSE, handle_pause, TORRENT_SERVICE_SCHEMA)
    hass.services.async_register(DOMAIN, SERVICE_RESUME, handle_resume, TORRENT_SERVICE_SCHEMA)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: NagareConfigEntry) -> bool:
    # Own session without a cookie jar: the client sends Deluge's session cookie
    # itself, and a shared jar would mix cookies of servers on the same host.
    session = async_create_clientsession(
        hass,
        verify_ssl=entry.data[CONF_VERIFY_SSL],
        auto_cleanup=False,
        cookie_jar=aiohttp.DummyCookieJar(),
    )
    entry.async_on_unload(session.close)
    client = DelugeClient(
        session,
        entry.data[CONF_HOST],
        entry.data[CONF_PORT],
        entry.data[CONF_PASSWORD],
        is_ssl=entry.data[CONF_SSL],
    )
    coordinator = NagareCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: NagareConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
