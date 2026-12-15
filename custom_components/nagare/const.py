from typing import Final

DOMAIN: Final = "nagare"
VERSION: Final = "0.1.11"

DEFAULT_PORT: Final = 8112
DEFAULT_SCAN_INTERVAL: Final = 30
MINIMUM_SCAN_INTERVAL: Final = 5
DEFAULT_MAX_TORRENTS: Final = 200

CONF_MAX_TORRENTS: Final = "max_torrents"

CARD_URL: Final = f"/{DOMAIN}/nagare-card.js"

SERVICE_PAUSE: Final = "pause"
SERVICE_RESUME: Final = "resume"
ATTR_DEVICE_ID: Final = "device_id"
ATTR_TORRENT_IDS: Final = "torrent_ids"
