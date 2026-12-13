import app from "./app.js";
import { loadBooks } from "./books.js";
import { PORT } from "./config.js";

try {
  await loadBooks();
  app.listen(PORT, () => {
    console.log(`Book Management API is running at http://localhost:${PORT}`);
    console.log("Try GET /health or GET /books");
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
