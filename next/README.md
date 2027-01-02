# NEST NEXT — zero-entry preview

This is a separate preview at /next/. The previous site and its localStorage records are not modified. New photos, character files and notes live only in this browser's IndexedDB; mood/timer/checklist settings are local. Originals may be downloaded individually; the preview supports JSON export, not restore or migration yet.

- Photo capture: selects one or multiple files, keeps originals, generates local thumbnails and downloadable Polaroid-style JPG.
- Role card capture: selects PNG/JSON, identifies common SillyTavern tEXt chara/ccv3 or JSON data.name, falls back to file name where unsupported. No account access or chat sync.
- Text/link capture: local-only title inference from URL hostname or text; does not send links to an outside metadata service.
- Public game headlines: daily refresh workflow uses only the linked public sources. Source failures retain earlier results; the UI reads the public news JSON, with a local snapshot fallback. Steam specials and Nintendo are direct official links, not personal account feeds.
- Tools: random choice, 25-minute timer, daily mood, and ready-made cosplay checklist.

The GitHub Pages frontend and public headlines are public, not an authenticated private site; personal content is never uploaded. Use a trusted browser, not a shared browser profile. The previous / root page is still available.

## Radar + creative studio

- The event calendar contains sourced, verified game-event dates with automatic China-server countdowns. New daily headlines are tagged using keywords; explicitly stated date ranges are reading cues, not inferred deadlines. Unverified dates are not made into countdowns. Star events to follow locally.
- `create.html` generates profile cards, 1–4 photo collages, and Polaroid-style images on-device. Choose a theme, add optional text and photos, preview and export PNG. No upload or login. Unsaved composition data lasts until the page is closed.
