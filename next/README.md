# NEST NEXT — zero-entry preview

This is a separate preview at /next/. The previous site and its localStorage records are not modified. New photos, character files and notes live only in this browser's IndexedDB; mood/timer/checklist settings are local. Originals may be downloaded individually; the preview supports JSON export, not restore or migration yet.

- Photo capture: selects one or multiple files, keeps originals, generates local thumbnails and downloadable Polaroid-style JPG.
- Role card capture: selects PNG/JSON, identifies common SillyTavern tEXt chara/ccv3 or JSON data.name, falls back to file name where unsupported. No account access or chat sync.
- Text/link capture: local-only title inference from URL hostname or text; does not send links to an outside metadata service.
- Public game headlines: the workflow collects linked public sources every four hours (00:31, 04:31, 08:31, 12:31, 16:31 and 20:31 Beijing time; GitHub may delay scheduled runs). Source failures retain earlier results. Open tabs check for the latest JSON every five minutes and when returning to the tab. Steam specials and Nintendo remain direct official links, not personal account feeds.
- Tools: random choice, 25-minute timer, daily mood, and ready-made cosplay checklist.

The GitHub Pages frontend and public headlines are public, not an authenticated private site; personal content is never uploaded. Use a trusted browser, not a shared browser profile. The previous / root page is still available.

## Radar + creative studio

- New Yan Yun and Identity V welfare, outfit and event headlines automatically become event cards. Existing manually checked entries remain, with URL deduplication. The collector reads article details and creates countdowns only from a unique range labelled 活动时间, 领取时间, 兑换时间 or 开放时间. Both endpoints must include month and day; ambiguous years, multiple periods and invalid dates produce no countdown. Explicit end times use UTC+08:00. Publication dates are never treated as activity start dates. Other new cards say 期限未公布 and stay visible for ten days. Headline/detail failures preserve previous data; events remain after leaving a short feed until expiry. The open page updates expiry every minute. Star events to follow locally.
- Run parser and failure-retention checks with `python3 -m unittest discover -s scripts -p 'test_*.py'`. The workflow also runs these checks before collecting data. Changes to the collector/workflow on main trigger an immediate collection.
- `create.html` generates profile cards, 1–4 photo collages, and Polaroid-style images on-device. Choose a theme, add optional text and photos, preview and export PNG. No upload or login. Unsaved composition data lasts until the page is closed.

