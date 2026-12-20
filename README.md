# NEST

**Personal Interest & Life Hub** — a private space for the things you love.

NEST is a front-end-first personal dashboard. M1 establishes the visual system, navigation, responsive shell and first local interactions.

## M1 spaces

- Home — personal dashboard
- Game room — game library and play records
- Cos room — cosplay projects and preparation
- AI room — character cards and related files (organization only; no built-in AI chat)
- Collection — links, images, music, articles and inspiration
- Life room — everyday notes and lists
- System — preferences and data controls

Video-specific and anime-specific rooms are intentionally excluded from the current scope.

## Run locally

This project uses JavaScript ES modules. Serve the folder over HTTP instead of opening index.html directly with file://.

For example:

    python3 -m http.server 8000

Then visit http://localhost:8000.

## GitHub Pages

The project uses relative asset paths and is designed to work from a repository subpath. To publish, open Settings → Pages, choose Deploy from a branch, select main and /(root), then save.

Note: GitHub Pages on a private repository may require a paid GitHub plan. If your account does not include private-repository Pages, keep this repository private and decide whether to publish a separate public deployment repository. Do not make this source repository public without deciding first.

## Data and privacy

M1 stores the appearance preference and demo task list in this browser's localStorage. This data stays in the current browser and is not synced or backed up. Structured module data and import/export will be designed in later milestones.

NEST is private by default. Never commit private character files, personal images or sensitive data into a public repository.
