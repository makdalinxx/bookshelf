// ============================================================
// index.js — Main Express server for Bookshelf app
// ============================================================

import express from "express";
import pg from "pg";
import dotenv from "dotenv";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
dotenv.config();

// ── Database connection ──────────────────────────────────────
const db = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

db.connect()
  .then(() => console.log("✅ Connected to PostgreSQL"))
  .catch((err) => console.error("❌ DB connection error:", err));

// ── Middleware ───────────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Helper: fetch book cover from Open Library ───────────────
// Returns a full cover URL or a fallback placeholder
async function getBookCover(isbn, olid) {
  if (isbn) {
    return `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;
  }
  if (olid) {
    return `https://covers.openlibrary.org/b/olid/${olid}-L.jpg`;
  }
  return "/images/no-cover.svg";
}

// ── Helper: search Open Library for a book by title ──────────
async function searchOpenLibrary(title) {
  try {
    const response = await axios.get(
      `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=5`
    );
    return response.data.docs || [];
  } catch (err) {
    console.error("Open Library search error:", err.message);
    return [];
  }
}

// ─────────────────────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────────────────────

// GET / — Home: list all books, support sort query param
app.get("/", async (req, res) => {
  // sortBy can be "rating", "recency", or "title"
  const sortBy = req.query.sort || "recency";

  const orderMap = {
    rating: "rating DESC, date_read DESC",
    recency: "date_read DESC, rating DESC",
    title: "title ASC",
  };
  const orderClause = orderMap[sortBy] || orderMap["recency"];

  try {
    const result = await db.query(
      `SELECT * FROM books ORDER BY ${orderClause}`
    );
    res.render("index", {
      books: result.rows,
      sortBy,
      error: null,
    });
  } catch (err) {
    console.error("Error fetching books:", err.message);
    res.render("index", { books: [], sortBy, error: "Could not load books." });
  }
});

// GET /book/:id — View a single book's full notes
app.get("/book/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query("SELECT * FROM books WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).render("error", { message: "Book not found." });
    }
    res.render("book", { book: result.rows[0] });
  } catch (err) {
    console.error("Error fetching book:", err.message);
    res.status(500).render("error", { message: "Server error." });
  }
});

// GET /add — Show the add-book form
app.get("/add", (req, res) => {
  res.render("form", { book: null, searchResults: null, error: null });
});

// GET /add/search — Search Open Library for cover/metadata
app.get("/add/search", async (req, res) => {
  const { title } = req.query;
  if (!title) {
    return res.render("form", { book: null, searchResults: null, error: "Please enter a title." });
  }
  const docs = await searchOpenLibrary(title);
  // Map results to a simpler shape for the template
  const searchResults = docs.slice(0, 5).map((doc) => ({
    title: doc.title,
    author: doc.author_name?.[0] || "Unknown",
    isbn: doc.isbn?.[0] || null,
    olid: doc.cover_edition_key || null,
    coverUrl: doc.isbn?.[0]
      ? `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-M.jpg`
      : doc.cover_edition_key
      ? `https://covers.openlibrary.org/b/olid/${doc.cover_edition_key}-M.jpg`
      : null,
    year: doc.first_publish_year || null,
  }));
  res.render("form", { book: null, searchResults, error: null });
});

// POST /add — Save a new book to the database
app.post("/add", async (req, res) => {
  const { title, author, isbn, olid, rating, date_read, notes, summary } = req.body;

  // Basic validation
  if (!title || !author) {
    return res.render("form", {
      book: null,
      searchResults: null,
      error: "Title and author are required.",
    });
  }

  // Build the cover URL from ISBN or OLID
  const cover_url = await getBookCover(isbn || null, olid || null);

  try {
    await db.query(
      `INSERT INTO books (title, author, isbn, olid, cover_url, rating, date_read, notes, summary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [title, author, isbn || null, olid || null, cover_url,
       rating || null, date_read || null, notes || null, summary || null]
    );
    res.redirect("/");
  } catch (err) {
    console.error("Error adding book:", err.message);
    res.render("form", {
      book: null,
      searchResults: null,
      error: "Could not save book. Please try again.",
    });
  }
});

// GET /edit/:id — Show the edit form pre-filled with book data
app.get("/edit/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query("SELECT * FROM books WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).render("error", { message: "Book not found." });
    }
    res.render("form", { book: result.rows[0], searchResults: null, error: null });
  } catch (err) {
    console.error("Error loading edit form:", err.message);
    res.status(500).render("error", { message: "Server error." });
  }
});

// POST /edit/:id — Update a book record
app.post("/edit/:id", async (req, res) => {
  const { id } = req.params;
  const { title, author, isbn, olid, rating, date_read, notes, summary } = req.body;

  if (!title || !author) {
    const result = await db.query("SELECT * FROM books WHERE id = $1", [id]);
    return res.render("form", {
      book: result.rows[0] || null,
      searchResults: null,
      error: "Title and author are required.",
    });
  }

  // Only regenerate cover if ISBN/OLID changed
  const cover_url = await getBookCover(isbn || null, olid || null);

  try {
    await db.query(
      `UPDATE books
       SET title=$1, author=$2, isbn=$3, olid=$4, cover_url=$5,
           rating=$6, date_read=$7, notes=$8, summary=$9, updated_at=NOW()
       WHERE id=$10`,
      [title, author, isbn || null, olid || null, cover_url,
       rating || null, date_read || null, notes || null, summary || null, id]
    );
    res.redirect(`/book/${id}`);
  } catch (err) {
    console.error("Error updating book:", err.message);
    res.status(500).render("error", { message: "Could not update book." });
  }
});

// POST /delete/:id — Delete a book
app.post("/delete/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM books WHERE id = $1", [id]);
    res.redirect("/");
  } catch (err) {
    console.error("Error deleting book:", err.message);
    res.status(500).render("error", { message: "Could not delete book." });
  }
});

// ── 404 catch-all ────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render("error", { message: "Page not found." });
});

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`📚 Bookshelf running at http://localhost:${PORT}`);
});
