from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import EntityCategory, UnitOfDataRate, UnitOfInformation
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.typing import StateType

from .coordinator import NagareConfigEntry, NagareCoordinator
from .entity import NagareEntity

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class NagareSensorDescription(SensorEntityDescription):
    value: Callable[[NagareCoordinator], StateType]


def counter(key: str, kind: str) -> NagareSensorDescription:
    return NagareSensorDescription(
        key=key,
        translation_key=key,
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda coordinator: coordinator.count(kind),
    )


SENSORS: tuple[NagareSensorDescription, ...] = (
    NagareSensorDescription(
        key="download_speed",
        translation_key="download_speed",
        device_class=SensorDeviceClass.DATA_RATE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfDataRate.BYTES_PER_SECOND,
        suggested_unit_of_measurement=UnitOfDataRate.MEGABYTES_PER_SECOND,
        suggested_display_precision=1,
        value=lambda coordinator: coordinator.data.download_rate,
    ),
    NagareSensorDescription(
        key="upload_speed",
        translation_key="upload_speed",
        device_class=SensorDeviceClass.DATA_RATE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfDataRate.BYTES_PER_SECOND,
        suggested_unit_of_measurement=UnitOfDataRate.MEGABYTES_PER_SECOND,
        suggested_display_precision=1,
        value=lambda coordinator: coordinator.data.upload_rate,
    ),
    counter("downloading_torrents", "downloading"),
    counter("seeding_torrents", "seeding"),
    counter("paused_torrents", "paused"),
    counter("errored_torrents", "error"),
    NagareSensorDescription(
        key="total_downloaded",
        translation_key="total_downloaded",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfInformation.BYTES,
        suggested_unit_of_measurement=UnitOfInformation.TERABYTES,
        suggested_display_precision=2,
        value=lambda coordinator: coordinator.data.total_downloaded,
    ),
    NagareSensorDescription(
        key="total_uploaded",
        translation_key="total_uploaded",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfInformation.BYTES,
        suggested_unit_of_measurement=UnitOfInformation.TERABYTES,
        suggested_display_precision=2,
        value=lambda coordinator: coordinator.data.total_uploaded,
    ),
    # Sums of what each torrent still in Deluge has transferred since it was added.
    # They survive daemon restarts but drop when a torrent is removed, hence TOTAL.
    NagareSensorDescription(
        key="all_time_downloaded",
        translation_key="all_time_downloaded",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.TOTAL,
        native_unit_of_measurement=UnitOfInformation.BYTES,
        suggested_unit_of_measurement=UnitOfInformation.TERABYTES,
        suggested_display_precision=2,
        value=lambda coordinator: coordinator.all_time_total("all_time_download"),
    ),
    NagareSensorDescription(
        key="all_time_uploaded",
        translation_key="all_time_uploaded",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.TOTAL,
        native_unit_of_measurement=UnitOfInformation.BYTES,
        suggested_unit_of_measurement=UnitOfInformation.TERABYTES,
        suggested_display_precision=2,
        value=lambda coordinator: coordinator.all_time_total("total_uploaded"),
    ),
    NagareSensorDescription(
        key="connections",
        translation_key="connections",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda coordinator: coordinator.data.connections,
    ),
    NagareSensorDescription(
        key="free_space",
        translation_key="free_space",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.MEASUREMENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        native_unit_of_measurement=UnitOfInformation.BYTES,
        suggested_unit_of_measurement=UnitOfInformation.GIGABYTES,
        suggested_display_precision=0,
        value=lambda coordinator: coordinator.data.free_space,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: NagareConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    async_add_entities(NagareSensor(entry.runtime_data, description) for description in SENSORS)


class NagareSensor(NagareEntity, SensorEntity):
    entity_description: NagareSensorDescription

    @property
    def native_value(self) -> StateType:
        return self.entity_description.value(self.coordinator)
