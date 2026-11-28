// Применяет db/schema.sql и добавляет стартовых сотрудников, если таблица пустая.
// Запуск: npm run db:migrate (читает DATABASE_URL из .env.local)
import { readFileSync } from "node:fs";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL не задан");
  process.exit(1);
}

const sql = postgres(url, { ssl: "require", max: 1, onnotice: () => {} });

try {
  const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
  await sql.unsafe(schema);

  const [{ count }] = await sql`SELECT count(*)::int AS count FROM employees`;
  if (count === 0) {
    const seed = [
      ["Арман", 350000],
      ["Гилман", 340000],
      ["Асылбек", 300000],
    ];
    for (const [i, [name, amount]] of seed.entries()) {
      const [{ id }] = await sql`
        INSERT INTO employees (name, color, sort) VALUES (${name}, ${i}, ${i}) RETURNING id`;
      await sql`INSERT INTO salaries (employee_id, from_month, amount) VALUES (${id}, '2020-01-01', ${amount})`;
    }
    console.log("Добавлены сотрудники:", seed.map((s) => s[0]).join(", "));
  }
  console.log("Миграция выполнена");
} finally {
  await sql.end();
}
