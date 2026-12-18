from __future__ import annotations

from unittest.mock import MagicMock, patch

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.nagare.api import DelugeAuthError, DelugeError
from custom_components.nagare.const import CARD_URL, DOMAIN
from custom_components.nagare.helpers import entry_for_device

PREFIX = "deluge_server"


def device_id(hass: HomeAssistant, entry: MockConfigEntry) -> str:
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert len(devices) == 1
    return devices[0].id


async def test_setup_creates_device_and_registers_card(
    hass: HomeAssistant, setup_integration: MockConfigEntry, frontend_stub: MagicMock
) -> None:
    assert setup_integration.state is ConfigEntryState.LOADED
    device = dr.async_get(hass).async_get(device_id(hass, setup_integration))
    assert device.name == "Deluge server"
    assert device.sw_version == "2.1.1"
    assert device.configuration_url == "http://192.168.1.4:8112"
    frontend_stub.assert_called_once()
    assert frontend_stub.call_args.args[1].startswith(f"{CARD_URL}?v=")


async def test_sensor_states(hass: HomeAssistant, setup_integration: MockConfigEntry) -> None:
    def state(name: str) -> str:
        return hass.states.get(f"sensor.{PREFIX}_{name}").state

    assert state("downloading_torrents") == "1"
    assert state("seeding_torrents") == "1"
    assert state("paused_torrents") == "1"
    assert state("errored_torrents") == "1"
    assert state("connections") == "57"
    assert float(state("download_speed")) == pytest.approx(9.0)
    assert float(state("uploaded_this_session")) == pytest.approx(12.7)
    # Sum over torrents still in Deluge: 1 MB + 3 GB + 0 + missing → 0.003001 TB.
    assert float(state("all_time_uploaded")) == pytest.approx(0.003001)
    assert float(state("all_time_downloaded")) == pytest.approx(0.00624)
    assert hass.states.get(f"binary_sensor.{PREFIX}_connection").state == "on"


async def test_sensors_become_unavailable_when_deluge_fails(
    hass: HomeAssistant, setup_integration: MockConfigEntry, client: MagicMock
) -> None:
    client.get_snapshot.side_effect = DelugeError("timeout")
    await setup_integration.runtime_data.async_refresh()
    await hass.async_block_till_done()

    assert hass.states.get(f"sensor.{PREFIX}_download_speed").state == "unavailable"
    # The connection sensor reports the outage instead of going unavailable itself.
    assert hass.states.get(f"binary_sensor.{PREFIX}_connection").state == "off"


async def test_auth_failure_starts_reauth(
    hass: HomeAssistant, setup_integration: MockConfigEntry, client: MagicMock
) -> None:
    client.get_snapshot.side_effect = DelugeAuthError("bad password")
    await setup_integration.runtime_data.async_refresh()
    await hass.async_block_till_done()

    flows = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert [flow["context"]["source"] for flow in flows] == ["reauth"]


async def test_pause_all_and_resume_all_buttons(
    hass: HomeAssistant, setup_integration: MockConfigEntry, client: MagicMock
) -> None:
    await hass.services.async_call(
        "button", "press", {"entity_id": f"button.{PREFIX}_pause_all"}, blocking=True
    )
    assert sorted(client.pause_torrents.await_args.args[0]) == ["aaa", "bbb", "ddd"]

    await hass.services.async_call(
        "button", "press", {"entity_id": f"button.{PREFIX}_resume_all"}, blocking=True
    )
    assert client.resume_torrents.await_args.args[0] == ["ccc"]


async def test_pause_and_resume_services(
    hass: HomeAssistant, setup_integration: MockConfigEntry, client: MagicMock
) -> None:
    target = {"device_id": device_id(hass, setup_integration), "torrent_ids": ["aaa"]}
    await hass.services.async_call(DOMAIN, "pause", target, blocking=True)
    client.pause_torrents.assert_awaited_with(["aaa"])
    await hass.services.async_call(DOMAIN, "resume", target, blocking=True)
    client.resume_torrents.assert_awaited_with(["aaa"])


async def test_service_rejects_unknown_device(
    hass: HomeAssistant, setup_integration: MockConfigEntry
) -> None:
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "pause", {"device_id": "missing", "torrent_ids": ["aaa"]}, blocking=True
        )


async def test_websocket_subscription_sends_card_payload(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    websocket = await hass_ws_client(hass)
    await websocket.send_json_auto_id(
        {"type": f"{DOMAIN}/subscribe", "device_id": device_id(hass, setup_integration)}
    )
    assert (await websocket.receive_json())["success"]

    payload = (await websocket.receive_json())["event"]
    assert payload["available"] is True
    assert payload["connections"] == 57
    assert payload["counts"] == {
        "error": 1,
        "downloading": 1,
        "checking": 0,
        "queued": 0,
        "seeding": 1,
        "paused": 1,
        "all": 4,
    }
    # Attention first: errors, then downloads, then seeding, then paused.
    assert [torrent["id"] for torrent in payload["torrents"]] == ["ddd", "aaa", "bbb", "ccc"]


async def test_websocket_subscription_rejects_unknown_device(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    websocket = await hass_ws_client(hass)
    await websocket.send_json_auto_id({"type": f"{DOMAIN}/subscribe", "device_id": "missing"})
    response = await websocket.receive_json()
    assert not response["success"]
    assert response["error"]["code"] == "device_not_found"


async def test_card_payload_respects_torrent_limit(
    hass: HomeAssistant, setup_integration: MockConfigEntry
) -> None:
    hass.config_entries.async_update_entry(setup_integration, options={"max_torrents": 2})
    payload = setup_integration.runtime_data.card_payload()
    assert [torrent["id"] for torrent in payload["torrents"]] == ["ddd", "aaa"]
    assert payload["counts"]["all"] == 4


async def test_unload(hass: HomeAssistant, setup_integration: MockConfigEntry) -> None:
    assert await hass.config_entries.async_unload(setup_integration.entry_id)
    await hass.async_block_till_done()
    assert setup_integration.state is ConfigEntryState.NOT_LOADED


async def test_websocket_refresh(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    client: MagicMock,
) -> None:
    calls_before = client.get_snapshot.await_count
    websocket = await hass_ws_client(hass)
    await websocket.send_json_auto_id(
        {"type": f"{DOMAIN}/refresh", "device_id": device_id(hass, setup_integration)}
    )
    response = await websocket.receive_json()
    assert response["success"]
    assert response["result"] == {"available": True}
    assert client.get_snapshot.await_count == calls_before + 1


async def test_card_payload_when_server_is_down(
    hass: HomeAssistant, setup_integration: MockConfigEntry, client: MagicMock
) -> None:
    client.get_snapshot.side_effect = DelugeError("timeout")
    await setup_integration.runtime_data.async_refresh()

    payload = setup_integration.runtime_data.card_payload()
    assert payload["available"] is False
    assert payload["host"] == "192.168.1.4"
    assert payload["last_update"] is not None
    assert "torrents" not in payload


async def test_action_error_is_reported(
    hass: HomeAssistant, setup_integration: MockConfigEntry, client: MagicMock
) -> None:
    client.pause_torrents.side_effect = DelugeError("timeout")
    with pytest.raises(HomeAssistantError) as error:
        await hass.services.async_call(
            DOMAIN,
            "pause",
            {"device_id": device_id(hass, setup_integration), "torrent_ids": ["aaa"]},
            blocking=True,
        )
    assert error.value.translation_key == "request_failed"


async def test_card_follows_server_that_is_down_at_startup(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    client: MagicMock,
) -> None:
    device = device_id(hass, setup_integration)
    client.get_snapshot.side_effect = DelugeError("timeout")
    with patch("custom_components.nagare.DelugeClient", return_value=client):
        await hass.config_entries.async_reload(setup_integration.entry_id)
        assert setup_integration.state is ConfigEntryState.SETUP_RETRY

        websocket = await hass_ws_client(hass)
        await websocket.send_json_auto_id({"type": f"{DOMAIN}/subscribe", "device_id": device})
        assert (await websocket.receive_json())["success"]
        assert (await websocket.receive_json())["event"] == {
            "available": False,
            "host": "192.168.1.4",
            "last_update": None,
        }

        client.get_snapshot.side_effect = None
        await websocket.send_json_auto_id({"type": f"{DOMAIN}/refresh", "device_id": device})
        messages = []
        while not messages or messages[-1]["type"] != "result":
            messages.append(await websocket.receive_json())

    assert messages[-1]["result"] == {"available": True}
    assert messages[-2]["event"]["available"] is True
    assert messages[-2]["event"]["counts"]["all"] == 4


async def test_retry_reports_server_that_is_still_down(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    client: MagicMock,
) -> None:
    device = device_id(hass, setup_integration)
    client.get_snapshot.side_effect = DelugeError("timeout")
    with patch("custom_components.nagare.DelugeClient", return_value=client):
        await hass.config_entries.async_reload(setup_integration.entry_id)
        websocket = await hass_ws_client(hass)
        await websocket.send_json_auto_id({"type": f"{DOMAIN}/refresh", "device_id": device})
        response = await websocket.receive_json()
    assert response["success"]
    assert response["result"] == {"available": False}


async def test_card_keeps_updating_after_reload(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    client: MagicMock,
) -> None:
    websocket = await hass_ws_client(hass)
    await websocket.send_json_auto_id(
        {"type": f"{DOMAIN}/subscribe", "device_id": device_id(hass, setup_integration)}
    )
    assert (await websocket.receive_json())["success"]
    assert (await websocket.receive_json())["event"]["available"] is True

    with patch("custom_components.nagare.DelugeClient", return_value=client):
        await hass.config_entries.async_reload(setup_integration.entry_id)
    while not (await websocket.receive_json())["event"]["available"]:
        pass

    client.get_snapshot.return_value.torrents = {}
    await setup_integration.runtime_data.async_refresh()
    assert (await websocket.receive_json())["event"]["counts"]["all"] == 0


async def test_device_lookup_uses_no_deprecated_api(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    caplog: pytest.LogCaptureFixture,
) -> None:
    entry = entry_for_device(hass, device_id(hass, setup_integration))
    assert entry is setup_integration
    assert "deprecated" not in caplog.text
