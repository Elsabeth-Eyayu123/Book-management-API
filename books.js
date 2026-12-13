import { readFile } from "node:fs/promises";
import { BOOKS_FILE } from "./config.js";

let books = [];
let nextId = 1;

export async function loadBooks() {
  let content;
  try {
    content = await readFile(BOOKS_FILE, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") throw new Error(`Startup failed: books.json was not found at ${BOOKS_FILE}`);
    throw new Error(`Startup failed while reading books.json: ${error.message}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Startup failed: books.json contains invalid JSON.");
  }

  if (!Array.isArray(parsed) || parsed.length < 3) {
    throw new Error("Startup failed: books.json must contain an array with at least three books.");
  }

  const valid = parsed.every((book) =>
    book && Number.isSafeInteger(book.id) && book.id > 0 &&
    ["title", "author", "genre"].every((field) =>
      typeof book[field] === "string" && book[field].trim() !== "")
  );
  if (!valid) throw new Error("Startup failed: each seed book needs a positive numeric ID and non-empty title, author, and genre.");
  const ids = parsed.map((book) => book.id);
  if (new Set(ids).size !== ids.length) throw new Error("Startup failed: books.json contains duplicate IDs.");

  books = parsed.map(({ id, title, author, genre }) => ({
    id, title: title.trim(), author: author.trim(), genre: genre.trim()
  }));
  nextId = Math.max(...ids) + 1;
}

export function getAllBooks(genre) {
  if (genre === undefined) return [...books];
  return books.filter((book) => book.genre.toLowerCase() === genre.toLowerCase());
}
export function getBookById(id) {
  return books.find((book) => book.id === id);
}
export function createBook(fields) {
  const book = { id: nextId, ...fields };
  nextId += 1;
  books.push(book);
  return book;
}
export function replaceBook(id, fields) {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) return undefined;
  books[index] = { id, ...fields };
  return books[index];
}
export function updateBook(id, fields) {
  const book = getBookById(id);
  if (!book) return undefined;
  Object.assign(book, fields);
  return book;
}
export function deleteBook(id) {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) return false;
  books.splice(index, 1);
  return true;
}
