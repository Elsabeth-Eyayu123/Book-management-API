import express from "express";
import { getAllBooks, getBookById, createBook, replaceBook, updateBook, deleteBook } from "./books.js";

const app = express();
app.use(express.json());

const allowedFields = ["title", "author", "genre"];

function validateBody(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Request body must be a JSON object.";
  const keys = Object.keys(body);
  if (keys.some((key) => !allowedFields.includes(key))) return "Only title, author, and genre fields are allowed.";
  if (!partial && allowedFields.some((field) => !(field in body))) return "title, author, and genre are all required.";
  if (partial && keys.length === 0) return "PATCH must include at least one editable field.";
  for (const key of keys) {
    if (typeof body[key] !== "string" || body[key].trim() === "") return `${key} must be a non-empty string.`;
  }
  return null;
}
function trimFields(body) {
  return Object.fromEntries(Object.entries(body).map(([key, value]) => [key, value.trim()]));
}
function parseId(value) {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

app.get("/books", (req, res) => {
  if (Object.hasOwn(req.query, "genre")) {
    if (typeof req.query.genre !== "string" || req.query.genre.trim() === "") {
      return res.status(400).json({ error: "Genre filter must be a non-empty string." });
    }
    return res.status(200).json(getAllBooks(req.query.genre.trim()));
  }
  return res.status(200).json(getAllBooks());
});

app.get("/books/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Book ID must be a positive integer." });
  const book = getBookById(id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  return res.status(200).json(book);
});

app.post("/books", (req, res) => {
  const error = validateBody(req.body);
  if (error) return res.status(400).json({ error });
  const book = createBook(trimFields(req.body));
  res.location(`/books/${book.id}`);
  return res.status(201).json(book);
});

app.put("/books/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Book ID must be a positive integer." });
  const error = validateBody(req.body);
  if (error) return res.status(400).json({ error });
  const book = replaceBook(id, trimFields(req.body));
  if (!book) return res.status(404).json({ error: "Book not found" });
  return res.status(200).json(book);
});

app.patch("/books/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Book ID must be a positive integer." });
  const error = validateBody(req.body, true);
  if (error) return res.status(400).json({ error });
  const book = updateBook(id, trimFields(req.body));
  if (!book) return res.status(404).json({ error: "Book not found" });
  return res.status(200).json(book);
});

app.delete("/books/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Book ID must be a positive integer." });
  if (!deleteBook(id)) return res.status(404).json({ error: "Book not found" });
  return res.status(204).end();
});

app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Malformed JSON request body." });
  }
  console.error(error.message);
  return res.status(500).json({ error: "Internal server error" });
});

export default app;
