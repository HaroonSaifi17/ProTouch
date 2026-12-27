# ProTouch

![Angular](https://img.shields.io/badge/Angular-17425B?style=flat) ![Express](https://img.shields.io/badge/Express-16685F?style=flat) ![MongoDB](https://img.shields.io/badge/MongoDB-474779?style=flat) ![Bun](https://img.shields.io/badge/Bun-774654?style=flat)

Browse home services, assemble a cart and manage appointments from the admin dashboard.

![ProTouch preview](docs/preview.jpg)

## Getting started

Use Bun 1.5 and Node.js 20.19 for this Angular 17 project.

Set `DB_CONNECTION_URL` in `backend/.env` to a local MongoDB URI. The API uses port 8000. Set `ADMIN_USERNAME`, `ADMIN_PASSWORD` and a long, random `JWT_ADMIN_SECRET` in `backend/.env`. Open http://localhost:4200. Service images are stored under `backend/files/images`.

```sh
bun install --frozen-lockfile
bun run setup
bun run dev
```

Run `bun run build` to create a production build.
