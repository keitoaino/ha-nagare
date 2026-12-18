from __future__ import annotations

import json
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
import pytest
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
    AiohttpClientMockResponse,
)

from custom_components.nagare.api import (
    DelugeAuthError,
    DelugeClient,
    DelugeError,
    DelugeNoDaemonError,
)

URL = "http://192.168.1.4:8112/json"


class FakeDeluge:
    """Answers Deluge Web UI JSON-RPC calls the way the real server does."""

    def __init__(self, mocker: AiohttpClientMocker) -> None:
        self.mocker = mocker
        self.password = "secret"
        self.session = "session-1"
        self.is_connected = False
        self.hosts: list[list[Any]] = [["host-1", "127.0.0.1", 58846, "localclient"]]
        self.host_status = "Online"
        self.calls: list[str] = []
        self.paused: list[str] = []

    def reply(self, body: dict[str, Any], result: Any, cookie: str | None = None) -> Any:
        return AiohttpClientMockResponse(
            "POST",
            URL,
            json={"result": result, "error": None, "id": body["id"]},
            cookies={"_session_id": cookie} if cookie else None,
        )

    async def __call__(self, method: str, url: Any, data: Any) -> AiohttpClientMockResponse:
        body = json.loads(data) if isinstance(data, str | bytes) else data
        name, params = body["method"], body["params"]
        self.calls.append(name)
        if name == "auth.login":
            is_valid = params[0] == self.password
            return self.reply(body, is_valid, self.session if is_valid else None)
        # The mocker records each request, headers included, before calling us.
        headers = self.mocker.mock_calls[-1][3] or {}
        if headers.get("Cookie") != f"_session_id={self.session}":
            return AiohttpClientMockResponse(
                "POST",
                URL,
                json={
                    "result": None,
                    "error": {"message": "Not authenticated", "code": 1},
                    "id": body["id"],
                },
            )
        results = {
            "web.connected": lambda: self.is_connected,
            "web.get_hosts": lambda: self.hosts,
            "web.get_host_status": lambda: [params[0], self.host_status, "2.1.1"],
            "web.connect": self.connect,
            "daemon.get_version": lambda: "2.1.1",
            "web.update_ui": lambda: {
                "connected": True,
                "stats": {
                    "download_rate": 1000,
                    "upload_rate": 2000,
                    "free_space": 5000,
                    "num_connections": 57,
                },
                "torrents": {"aaa": {"name": "ubuntu", "state": "Seeding"}},
            },
            "core.get_session_status": lambda: {"total_download": 10, "total_upload": 20},
            "core.pause_torrents": lambda: self.paused.extend(params[0]),
        }
        return self.reply(body, results[name]())

    def connect(self) -> list[Any]:
        self.is_connected = True
        return []


@pytest.fixture
def deluge(aioclient_mock: AiohttpClientMocker) -> FakeDeluge:
    fake = FakeDeluge(aioclient_mock)
    aioclient_mock.post(URL, side_effect=fake)
    return fake


def make_client(hass: HomeAssistant, password: str = "secret") -> DelugeClient:
    return DelugeClient(async_get_clientsession(hass), "192.168.1.4", 8112, password, is_ssl=False)


async def test_snapshot_logs_in_and_connects_daemon(
    hass: HomeAssistant, deluge: FakeDeluge
) -> None:
    snapshot = await make_client(hass).get_snapshot()

    assert deluge.is_connected
    assert deluge.calls[:2] == ["auth.login", "web.connected"]
    assert "web.connect" in deluge.calls
    assert snapshot.download_rate == 1000
    assert snapshot.upload_rate == 2000
    assert snapshot.free_space == 5000
    assert snapshot.connections == 57
    assert (snapshot.total_downloaded, snapshot.total_uploaded) == (10, 20)
    assert list(snapshot.torrents) == ["aaa"]


async def test_wrong_password_raises_auth_error(hass: HomeAssistant, deluge: FakeDeluge) -> None:
    with pytest.raises(DelugeAuthError):
        await make_client(hass, password="wrong").ensure_daemon_connection()


async def test_expired_session_logs_in_again(hass: HomeAssistant, deluge: FakeDeluge) -> None:
    client = make_client(hass)
    await client.ensure_daemon_connection()
    deluge.session = "session-2"

    await client.pause_torrents(["aaa"])

    assert deluge.paused == ["aaa"]
    assert deluge.calls.count("auth.login") == 2


async def test_no_daemon_online(hass: HomeAssistant, deluge: FakeDeluge) -> None:
    deluge.host_status = "Offline"
    with pytest.raises(DelugeNoDaemonError):
        await make_client(hass).ensure_daemon_connection()


async def test_no_daemon_configured(hass: HomeAssistant, deluge: FakeDeluge) -> None:
    deluge.hosts = []
    with pytest.raises(DelugeNoDaemonError):
        await make_client(hass).ensure_daemon_connection()


async def test_http_error_raises_deluge_error(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.post(URL, status=502)
    with pytest.raises(DelugeError):
        await make_client(hass).ensure_daemon_connection()
