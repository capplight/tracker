-- Сотрудники
CREATE TABLE IF NOT EXISTS employees (
  id         serial PRIMARY KEY,
  name       text NOT NULL,
  color      int  NOT NULL DEFAULT 0,
  active     boolean NOT NULL DEFAULT true,
  sort       int  NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Оклад на руки, действует с первого дня месяца from_month
CREATE TABLE IF NOT EXISTS salaries (
  employee_id int  NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  from_month  date NOT NULL,
  amount      int  NOT NULL CHECK (amount >= 0),
  PRIMARY KEY (employee_id, from_month)
);

-- Отметка за день: пришёл / полдня / не пришёл
CREATE TABLE IF NOT EXISTS attendance (
  employee_id int  NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  day         date NOT NULL,
  status      text NOT NULL CHECK (status IN ('present', 'half', 'absent')),
  arrived     time,
  reason      text CHECK (reason IN ('personal', 'weather', 'asked', 'other')),
  comment     text,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (employee_id, day)
);

CREATE INDEX IF NOT EXISTS attendance_day_idx ON attendance (day);
