# 📚 Bookshelf

A personal book notes and review app — inspired by [Derek Sivers' book list](https://sive.rs/book).

Track every book you read with cover art, ratings, notes, and sortable views.

---

## Features

- 📖 **Book library** — store title, author, rating, date read, and personal notes
- 🖼 **Automatic cover art** via the [Open Library Covers API](https://openlibrary.org/dev/docs/api)
- 🔍 **Search Open Library** while adding a book to auto-fill details
- ↕️ **Sort** by rating, recency, or title
- ✏️ **Full CRUD** — add, view, edit, and delete books
- 📱 Responsive design

---

## Tech Stack

| Layer    | Technology                  |
|----------|-----------------------------|
| Server   | Node.js + Express.js        |
| Database | PostgreSQL + `pg`           |
| Views    | EJS templating              |
| API      | Open Library Covers & Search|
| HTTP     | Axios                       |

---

## Getting Started

### 1. Prerequisites

- Node.js ≥ 18
- PostgreSQL running locally

### 2. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/bookshelf.git
cd bookshelf
npm install
```

### 3. Set Up the Database

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE bookshelf;"

# Run the schema (creates the table + seed data)
psql -U postgres -d bookshelf -f schema.sql
```

### 4. Configure Environment (optional)

By default the app connects as `postgres` on `localhost:5432` with password `postgres`.
Override with environment variables:

```bash
export DB_USER=your_user
export DB_PASSWORD=your_password
export DB_NAME=bookshelf
export DB_HOST=localhost
export DB_PORT=5432
export PORT=3000
```

Or create a `.env` file and use [dotenv](https://www.npmjs.com/package/dotenv).

### 5. Run

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
bookshelf/
├── index.js              # Express server & all routes
├── schema.sql            # PostgreSQL schema + seed data
├── package.json
├── public/
│   ├── css/style.css     # All styles
│   ├── js/main.js        # Client-side JS
│   └── images/           # Static assets
└── views/
    ├── index.ejs         # Home — book grid
    ├── book.ejs          # Single book detail
    ├── form.ejs          # Add / Edit form
    ├── error.ejs         # Error page
    └── partials/
        ├── header.ejs
        └── footer.ejs
```

---

## API Used

**Open Library Covers API** — free, no key required.

- Cover by ISBN: `https://covers.openlibrary.org/b/isbn/{ISBN}-L.jpg`
- Cover by OLID: `https://covers.openlibrary.org/b/olid/{OLID}-L.jpg`
- Search: `https://openlibrary.org/search.json?title={TITLE}&limit=5`

---

## Database Schema

```sql
CREATE TABLE books (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(255) NOT NULL,
  author     VARCHAR(255) NOT NULL,
  isbn       VARCHAR(20),
  olid       VARCHAR(50),
  cover_url  TEXT,
  rating     SMALLINT CHECK (rating >= 1 AND rating <= 10),
  date_read  DATE,
  summary    TEXT,
  notes      TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```
