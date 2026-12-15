from __future__ import annotations

from contextlib import suppress
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState, OperationNotAllowed
from homeassistant.const import CONF_HOST
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
import voluptuous as vol

from .const import ATTR_DEVICE_ID, DOMAIN
from .helpers import entry_for_device


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, websocket_subscribe)
    websocket_api.async_register_command(hass, websocket_refresh)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/subscribe", vol.Required(ATTR_DEVICE_ID): str}
)
@callback
def websocket_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    message: dict[str, Any],
) -> None:
    entry = entry_for_device(hass, message[ATTR_DEVICE_ID])
    if entry is None:
        connection.send_error(message["id"], "device_not_found", "Not a Nagare server")
        return

    remove_listener: CALLBACK_TYPE | None = None

    @callback
    def send(payload: dict[str, Any]) -> None:
        connection.send_message(websocket_api.event_message(message["id"], payload))

    @callback
    def detach() -> None:
        nonlocal remove_listener
        if remove_listener is not None:
            remove_listener()
            remove_listener = None

    # Every reload creates a new coordinator, and there is none while Deluge is down at
    # startup, so the subscription follows the config entry instead of one coordinator.
    @callback
    def follow_entry() -> None:
        nonlocal remove_listener
        detach()
        if entry.state is ConfigEntryState.LOADED:
            coordinator = entry.runtime_data
            remove_listener = coordinator.async_add_listener(
                lambda: send(coordinator.card_payload())
            )
            send(coordinator.card_payload())
        elif entry.state is not ConfigEntryState.SETUP_IN_PROGRESS:
            send({"available": False, "host": entry.data[CONF_HOST], "last_update": None})

    remove_state_listener = entry.async_on_state_change(follow_entry)

    @callback
    def unsubscribe() -> None:
        remove_state_listener()
        detach()

    connection.subscriptions[message["id"]] = unsubscribe
    connection.send_result(message["id"])
    follow_entry()


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/refresh", vol.Required(ATTR_DEVICE_ID): str}
)
@websocket_api.async_response
async def websocket_refresh(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    message: dict[str, Any],
) -> None:
    entry = entry_for_device(hass, message[ATTR_DEVICE_ID])
    if entry is None:
        connection.send_error(message["id"], "device_not_found", "Not a Nagare server")
        return
    if entry.state is ConfigEntryState.LOADED:
        await entry.runtime_data.async_refresh()
    else:
        # Not allowed while a setup attempt runs; its outcome reaches the subscription.
        with suppress(OperationNotAllowed):
            await hass.config_entries.async_reload(entry.entry_id)
    is_available = entry.state is ConfigEntryState.LOADED and entry.runtime_data.last_update_success
    connection.send_result(message["id"], {"available": is_available})
