# 🦈 Orca

Orca is a minimal team management app with focus on modularity and community driven plugin support.

## 🚀 Quickstart — Local Development

1. Install dependencies

```bash
pnpm install
```

2. Start database

```bash
pnpm db:start
```

**Default DB configuration** (from `compose.yaml`):

* User: `root`
* Password: `mysecretpassword`
* DB name: `local`
* Port: `5432`

3. Set `DATABASE_URL` environment variable

`drizzle.config.ts` expects the environment variable `DATABASE_URL`. Create a `.env` file in the project root or export the variable in your shell. Example `.env`:

```env
DATABASE_URL=postgres://root:mysecretpassword@localhost:5432/local
```

4. Start the dev server

```bash
pnpm dev
```
