# Nagare

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)
[![Validate and release](https://github.com/keitoaino/ha-nagare/actions/workflows/release.yml/badge.svg)](https://github.com/keitoaino/ha-nagare/actions/workflows/release.yml)

Nagare (流れ, "flow") connects Home Assistant to a [Deluge](https://deluge-torrent.org) server through its Web UI and adds a dashboard card for your torrents.

<p align="center">
  <img src="docs/screenshots/full-dark.png" alt="Nagare card in the full layout: filter chips with counts, a list of torrents with progress bars, and the total download and upload speeds" width="560">
</p>

## Install

[![Open your Home Assistant instance and open the Nagare repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=keitoaino&repository=ha-nagare&category=integration)

1. Use the button above, or in HACS open the menu › Custom repositories and add `https://github.com/keitoaino/ha-nagare` as an **Integration**.
2. Install **Nagare** and restart Home Assistant.
3. Go to Settings › Devices & services › Add integration › **Nagare**, then enter the Web UI's host, port (8112 by default) and password.

The card is part of the integration: Home Assistant loads it on its own, with no dashboard resource to add.

## What you get

One device per server, with:

| Entity | Type |
| --- | --- |
| Pause all, Resume all | Button |
| Download speed, Upload speed | Sensor |
| Downloading, Seeding, Paused, Errored torrents | Sensor |
| Connections (open peer connections across all torrents) | Sensor |
| Downloaded this session, Uploaded this session (since the Deluge daemon started) | Sensor |
| All-time downloaded, All-time uploaded (summed over the torrents still in Deluge) | Sensor |
| Connection, Free space | Diagnostic |

### Options

| Option | Default |
| --- | --- |
| Update interval (seconds) | 30 |
| Torrents available to the card, errors first | 200 |

### Services

`nagare.pause` and `nagare.resume` take a `device_id` and a list of `torrent_ids` (info hashes).

The integration's icon ships in `custom_components/nagare/brand`, which Home Assistant shows for custom integrations on its own.

## Card

The card has three layouts and follows your theme, light or dark.

| Dark | Light |
| --- | --- |
| <img src="docs/screenshots/full-dark.png" alt="Full layout in a dark theme" width="400"> | <img src="docs/screenshots/full-light.png" alt="Full layout in a light theme" width="400"> |

| Compact | Summary |
| --- | --- |
| <img src="docs/screenshots/compact.png" alt="Compact layout: one line per torrent with its speed, queue position or ratio" width="400"> | <img src="docs/screenshots/summary.png" alt="Summary layout: total speeds and counts of downloading, seeding, waiting and errored torrents" width="400"> |

```yaml
type: custom:nagare-card
device_id: 0123456789abcdef0123456789abcdef
title: Torrents
layout: full # full, compact or summary
filter: all # all, downloading, seeding, paused or error
sort: attention # attention, name, progress or added
max_items: 8
show_title: true
show_speeds: true
show_filters: true
show_progress: true
scrollable: false # true shows every torrent, scrolling inside max_items rows
```

To scroll through every torrent instead of cutting the list off, turn on `scrollable` and raise "Torrents available to the card" in the integration's options above your torrent count.

All options are also in the visual editor. The card only uses Home Assistant's theme variables, so it follows whatever theme you use.

The card and the integration are in English. To add a language, copy `frontend/src/translations/en.json` and `custom_components/nagare/translations/en.json` to the new language code (for example `de.json`) and translate both; the card picks up new files on its own and follows the language set in your Home Assistant profile.

## Development

The card's source is in `frontend/` (Lit, TypeScript, Vite). It builds into `custom_components/nagare/frontend/nagare-card.js`, which is committed because HACS installs straight from the repository.

```sh
cd frontend
npm install
npm run build
```

Linting uses [Ruff](https://docs.astral.sh/ruff/) for the integration (settings in `pyproject.toml`) and ESLint with the TypeScript and Lit plugins for the card:

```sh
uvx ruff check custom_components
uvx ruff format custom_components
cd frontend
npm run lint
npm run format
```

The card is formatted with Prettier (settings in `frontend/.prettierrc.json`).

Tests use pytest with [pytest-homeassistant-custom-component](https://github.com/MatthewFlamm/pytest-homeassistant-custom-component) for the integration and Vitest for the card:

```sh
python3.14 -m venv .venv
.venv/bin/pip install -r requirements_test.txt
.venv/bin/pytest
cd frontend
npm test
```

## Releases

Every push to `main` runs HACS and hassfest validation, both linters and the tests, and checks that the committed card bundle matches its source. When `version` in `manifest.json` (and `VERSION` in `const.py`) changes to a version that has no tag yet, the workflow tags it and publishes a GitHub release, and HACS offers that release as an update.

## License

MIT
