-- Book schema. Safe to run again: it only creates what is missing.
-- Amounts are whole santim (1 birr = 100 santim), like the ብር / ሳ columns of the booklet.
-- Years and months are Ethiopian (E.C.): month 1 = መስከረም … 12 = ነሐሴ, 13 = ጳጉሜ.

-- One member = one booklet (የአባልነት ደብተር)
CREATE TABLE IF NOT EXISTS member (
  id             serial PRIMARY KEY,
  number         integer NOT NULL UNIQUE CHECK (number > 0),   -- ቁጥር
  full_name      text NOT NULL,                                 -- ሙሉ ስም
  sub_city       text,                                          -- ክ/ከ
  kebele         text,                                          -- ቀ
  phone          text,                                          -- ስልክ ቁ.
  fellowship     text,                                          -- የቤት ህብረትዎ ስም
  monthly_amount integer NOT NULL DEFAULT 10000 CHECK (monthly_amount > 0),
  active         boolean NOT NULL DEFAULT true,
  notes          text,
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- One row = one filled line of the booklet table (የወር ገቢ for one month)
CREATE TABLE IF NOT EXISTS payment (
  id         serial PRIMARY KEY,
  member_id  integer NOT NULL REFERENCES member(id) ON DELETE RESTRICT,
  year       integer NOT NULL,
  month      integer NOT NULL CHECK (month BETWEEN 1 AND 12),
  amount     integer NOT NULL CHECK (amount > 0),
  paid_on    date NOT NULL,
  note       text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (member_id, year, month)
);
CREATE INDEX IF NOT EXISTS payment_year_month ON payment (year, month);

-- What the money is spent on: charity, mission, …
CREATE TABLE IF NOT EXISTS fund (
  id     serial PRIMARY KEY,
  name   text NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS expense (
  id          serial PRIMARY KEY,
  fund_id     integer NOT NULL REFERENCES fund(id) ON DELETE RESTRICT,
  spent_on    date NOT NULL,
  year        integer NOT NULL,   -- Ethiopian year/month of spent_on, kept for reports
  month       integer NOT NULL CHECK (month BETWEEN 1 AND 13),
  amount      integer NOT NULL CHECK (amount > 0),
  description text NOT NULL,
  paid_to     text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS expense_year_month ON expense (year, month);

-- Money already in hand before the book went digital
CREATE TABLE IF NOT EXISTS settings (
  id              integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  opening_balance integer NOT NULL DEFAULT 0
);
INSERT INTO settings (id) VALUES (1) ON CONFLICT DO NOTHING;

INSERT INTO fund (name) VALUES ('በጎ አድራጎት'), ('ሚሽን'), ('ሌሎች ወጪዎች') ON CONFLICT DO NOTHING;
