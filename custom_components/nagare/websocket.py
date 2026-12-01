from __future__ import annotations

from typing import Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
import voluptuous as vol

from .const import ATTR_DEVICE_ID, DOMAIN
from .helpers import coordinator_for_device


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
    try:
        coordinator = coordinator_for_device(hass, message[ATTR_DEVICE_ID])
    except ServiceValidationError:
        connection.send_error(
            message["id"], "device_not_found", "No loaded Nagare server for this device"
        )
        return

    @callback
    def send_update() -> None:
        connection.send_message(
            websocket_api.event_message(message["id"], coordinator.card_payload())
        )

    connection.subscriptions[message["id"]] = coordinator.async_add_listener(send_update)
    connection.send_result(message["id"])
    send_update()


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/refresh", vol.Required(ATTR_DEVICE_ID): str}
)
@websocket_api.async_response
async def websocket_refresh(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    message: dict[str, Any],
) -> None:
    try:
        coordinator = coordinator_for_device(hass, message[ATTR_DEVICE_ID])
    except ServiceValidationError:
        connection.send_error(
            message["id"], "device_not_found", "No loaded Nagare server for this device"
        )
        return
    await coordinator.async_refresh()
    connection.send_result(message["id"], {"available": coordinator.last_update_success})
