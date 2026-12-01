from __future__ import annotations

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import NagareConfigEntry
from .entity import NagareEntity

PARALLEL_UPDATES = 1

PAUSE_ALL = ButtonEntityDescription(key="pause_all", translation_key="pause_all")
RESUME_ALL = ButtonEntityDescription(key="resume_all", translation_key="resume_all")


async def async_setup_entry(
    hass: HomeAssistant,
    entry: NagareConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    async_add_entities(
        [NagareButton(coordinator, PAUSE_ALL), NagareButton(coordinator, RESUME_ALL)]
    )


class NagareButton(NagareEntity, ButtonEntity):
    async def async_press(self) -> None:
        if self.entity_description.key == PAUSE_ALL.key:
            await self.coordinator.async_pause(
                self.coordinator.torrent_ids(
                    {"downloading", "seeding", "queued", "checking", "error"}
                )
            )
        else:
            await self.coordinator.async_resume(self.coordinator.torrent_ids({"paused"}))
