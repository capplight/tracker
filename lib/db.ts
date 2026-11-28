import "server-only";
import postgres from "postgres";

declare global {
  var __trackerSql: ReturnType<typeof postgres> | undefined;
}

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL не задан");
  return postgres(url, {
    ssl: "require",
    max: 3,
    idle_timeout: 20,
    prepare: false, // пулер Neon (pgbouncer) не поддерживает prepared statements
    types: {
      // date и time отдаём строками, без перевода в часовой пояс сервера
      date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x },
    },
  });
}

export const sql = globalThis.__trackerSql ?? create();
if (process.env.NODE_ENV !== "production") globalThis.__trackerSql = sql;
