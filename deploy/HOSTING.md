# Putting Wanderlux online (free PHP + MySQL host, e.g. InfinityFree)

Files in this folder:

| File | What it is for |
|---|---|
| `wanderlux_hosted.sql` | The database for a host. It has no CREATE/DROP DATABASE lines. Import it in phpMyAdmin into the database your host made for you. |
| `uploads.htaccess` | Copy to `htdocs/uploads/.htaccess` so PHP files can never run from the photo folder. |

## First deploy
1. Create the hosting account, then a MySQL database. Note the host (`sqlXXX...`), full database name, username, password.
2. phpMyAdmin → select that database → Import → `wanderlux_hosted.sql`.
3. In `frontend`: `npm run build:online` (this builds for a site at the domain root).
4. Upload to the host's `htdocs`:
   - everything inside `frontend/dist/`  →  `htdocs/`
   - everything inside `backend/`        →  `htdocs/api/`
   - an empty folder `uploads`           →  `htdocs/uploads/` (add `uploads.htaccess` as `.htaccess`)
5. Edit `htdocs/api/config.php` on the host: database host/name/user/pass and `public_url`. Keep `debug` false.
6. Change the demo passwords (see `database/maintenance.sql`, query 1).

## Updating later
- Changed anything in `frontend/src`: run `npm run build:online`, delete `htdocs/assets` on the host, upload the new `dist` contents.
- Changed a file in `backend/src`: upload just that file to `htdocs/api/src/`. Never overwrite the host's `api/config.php`.
- Never re-import the SQL file on a live site, it replaces all bookings and users.
