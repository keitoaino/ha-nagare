from __future__ import annotations

from collections.abc import Generator
from unittest.mock import AsyncMock, MagicMock, patch

from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import config_validation as cv
import probatio
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.nagare.api import DelugeAuthError, DelugeError, DelugeNoDaemonError
from custom_components.nagare.const import DOMAIN

from .conftest import ENTRY_DATA


@pytest.fixture(autouse=True)
def mock_setup_entry(frontend_stub: MagicMock) -> Generator[AsyncMock]:
    with patch("custom_components.nagare.async_setup_entry", return_value=True) as setup_entry:
        yield setup_entry


@pytest.fixture
def flow_client(client: MagicMock) -> Generator[MagicMock]:
    with patch("custom_components.nagare.config_flow.DelugeClient", return_value=client):
        yield client


async def test_user_flow_creates_entry(hass: HomeAssistant, flow_client: MagicMock) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"

    result = await hass.config_entries.flow.async_configure(result["flow_id"], ENTRY_DATA)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Deluge (192.168.1.4)"
    assert result["data"] == ENTRY_DATA


@pytest.mark.parametrize(
    ("error", "field", "key"),
    [
        (DelugeAuthError("bad"), "password", "invalid_auth"),
        (DelugeNoDaemonError("none"), "base", "no_daemon"),
        (DelugeError("timeout"), "base", "cannot_connect"),
    ],
)
async def test_user_flow_errors_then_recovers(
    hass: HomeAssistant, flow_client: MagicMock, error: Exception, field: str, key: str
) -> None:
    flow_client.ensure_daemon_connection.side_effect = error
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], ENTRY_DATA)
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {field: key}

    flow_client.ensure_daemon_connection.side_effect = None
    result = await hass.config_entries.flow.async_configure(result["flow_id"], ENTRY_DATA)
    assert result["type"] is FlowResultType.CREATE_ENTRY


async def test_user_flow_aborts_for_configured_server(
    hass: HomeAssistant, flow_client: MagicMock, config_entry: MockConfigEntry
) -> None:
    config_entry.add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], ENTRY_DATA)
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def test_reauth_updates_password(
    hass: HomeAssistant, flow_client: MagicMock, config_entry: MockConfigEntry
) -> None:
    config_entry.add_to_hass(hass)
    result = await config_entry.start_reauth_flow(hass)
    assert result["step_id"] == "reauth_confirm"

    flow_client.ensure_daemon_connection.side_effect = DelugeAuthError("bad")
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"password": "still-wrong"}
    )
    assert result["errors"] == {"password": "invalid_auth"}

    flow_client.ensure_daemon_connection.side_effect = None
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"password": "new-secret"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reauth_successful"
    assert config_entry.data["password"] == "new-secret"


async def test_options_flow(hass: HomeAssistant, config_entry: MockConfigEntry) -> None:
    config_entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(config_entry.entry_id)
    assert result["type"] is FlowResultType.FORM

    # Regression: the form failed with "400: Bad Request" when a number field had no unit.
    fields = probatio.to_field_list(result["data_schema"], custom_serializer=cv.custom_serializer)
    assert [field["name"] for field in fields] == ["scan_interval", "max_torrents"]

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"scan_interval": 15.0, "max_torrents": 1000.0}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert config_entry.options == {"scan_interval": 15, "max_torrents": 1000}
