# NEST

A little private space for the things you love. NEST is a static, front-end-first personal dashboard.

## M2 — working rooms

- Home: recent records, local to-do list, search and appearance
- Game room: games, platforms, play status, progress and reference links
- Cos room: projects, characters, dates and preparations
- AI room: organize character cards, world books and other files (no AI chat), optional attachment up to 1 MB
- Collection: links, notes, images and Polaroid memories (photos are resized)
- Life room: notes, plans, wishes and lists
- System: nickname, theme, JSON backup and restore

All modules support adding, editing, filtering and deleting local records. Existing NEST to-do and theme storage is retained.

## Run / deploy

Serve the root over HTTP, e.g. `python3 -m http.server 8000`. GitHub Pages uses the main branch root. Relative paths support repository subpaths. The existing iOS project is unchanged.

## Privacy and data

The website code is public if hosted on public GitHub Pages. Personal records are kept in the current browser's localStorage, not sent to a server. This is not encrypted or authenticated private hosting; anyone with access to the same browser profile may access local data. Data does not sync across devices. Browser quotas and storage clearing can cause loss. Export JSON backups regularly and keep the backup private; imports replace current content after confirmation. Never commit personal records, credentials or private files to this repository. No external fonts or analytics are required.
