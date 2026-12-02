# Database

PostgreSQL is optional for running the initial API. Set `DATABASE_URL` in `backend/.env` to enable it.

Apply migrations in ascending order. Example using `psql`:

```powershell
psql "$env:DATABASE_URL" -f database/migrations/001_initial_schema.sql
psql "$env:DATABASE_URL" -f database/seeds/001_demo_seed.sql
```

The seed uses clearly labelled demo records. Review and adapt it before using any real student data.
