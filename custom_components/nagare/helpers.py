from __future__ import annotations

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr

from .const import DOMAIN
from .coordinator import NagareConfigEntry, NagareCoordinator


def entry_for_device(hass: HomeAssistant, device_id: str) -> NagareConfigEntry | None:
    device = dr.async_get(hass).async_get(device_id)
    if device is None:
        return None
    # entity.py identifies each device by its config entry ID.
    for domain, entry_id in device.identifiers:
        if domain == DOMAIN:
            return hass.config_entries.async_get_entry(entry_id)
    return None


def coordinator_for_device(hass: HomeAssistant, device_id: str) -> NagareCoordinator:
    entry = entry_for_device(hass, device_id)
    if entry is not None and entry.state is ConfigEntryState.LOADED:
        return entry.runtime_data
    raise ServiceValidationError(
        translation_domain=DOMAIN,
        translation_key="device_not_found",
        translation_placeholders={"device_id": device_id},
    )
