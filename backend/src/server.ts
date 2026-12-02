import { app } from "./app";
import { env } from "./config/env";
import { pool } from "./config/db";

const server = app.listen(env.PORT, () => {
  console.log(`NourishNet API listening on http://localhost:${env.PORT}`);
  console.log(pool ? "Database pool configured." : "Database not configured; API running in scaffold mode.");
});

const shutdown = async () => {
  server.close(async () => {
    if (pool) await pool.end();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
