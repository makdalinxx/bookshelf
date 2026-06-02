-- ============================================================
-- schema.sql — PostgreSQL schema for the Bookshelf app
-- Run with: psql -U postgres -d bookshelf -f schema.sql
-- ============================================================

-- Create the database (run separately if needed):
-- CREATE DATABASE bookshelf;

-- Drop table if re-running to reset
DROP TABLE IF EXISTS books;

CREATE TABLE books (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(255)  NOT NULL,
  author      VARCHAR(255)  NOT NULL,
  isbn        VARCHAR(20),                  -- Used to fetch Open Library cover
  olid        VARCHAR(50),                  -- Open Library Edition ID (fallback cover)
  cover_url   TEXT,                         -- Resolved cover URL cached here
  rating      SMALLINT CHECK (rating >= 1 AND rating <= 10),
  date_read   DATE,
  summary     TEXT,                         -- One-sentence or short blurb
  notes       TEXT,                         -- Full markdown-style notes
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- ── Sample seed data ─────────────────────────────────────────
INSERT INTO books (title, author, isbn, cover_url, rating, date_read, summary, notes) VALUES
(
  'Atomic Habits',
  'James Clear',
  '9780735211292',
  'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
  9,
  '2023-03-15',
  'Small changes compound into remarkable results over time.',
  '## Key Ideas

- **1% better every day** — tiny gains of 1% compound to 37x improvement over a year.
- Habits are the compound interest of self-improvement.
- Focus on systems, not goals. Goals are for direction; systems are for progress.

## The Four Laws of Behaviour Change
1. Make it obvious
2. Make it attractive
3. Make it easy
4. Make it satisfying

## Favourite Quote
"You do not rise to the level of your goals. You fall to the level of your systems."'
),
(
  'Deep Work',
  'Cal Newport',
  '9781455586691',
  'https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg',
  8,
  '2023-06-20',
  'Focused work without distraction is the superpower of the 21st century.',
  '## Core Thesis
Deep work — cognitively demanding tasks performed in a state of distraction-free concentration — is becoming rare and more valuable simultaneously.

## Strategies
- **Time blocking**: Schedule every minute of your workday.
- **Embrace boredom**: Resist the urge to switch to distraction at the first sign of boredom.
- **Drain the shallow**: Cut low-value tasks aggressively.

## My Takeaway
I started doing 2-hour deep work blocks each morning after reading this. Game changer.'
),
(
  'The Pragmatic Programmer',
  'David Thomas & Andrew Hunt',
  '9780135957059',
  'https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg',
  10,
  '2022-11-01',
  'Timeless advice for software craftspeople — still relevant decades later.',
  '## Stand-out Tips
- **DRY**: Don''t Repeat Yourself — every piece of knowledge must have a single authoritative representation.
- **Orthogonality**: Design components that are independent and have a single, well-defined purpose.
- **Tracer Bullets**: Build end-to-end skeletons first, then flesh them out.
- **Broken Windows**: Fix bad design, wrong decisions, and poor code immediately.

## Why 10/10
This book changed how I think about software. It is not a book you read once; it is one you return to.'
);
