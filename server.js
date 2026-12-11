require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 3000;

async function start() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing: add it to your .env file");
  }
  await mongoose.connect(process.env.DATABASE_URL);
  console.log("Database connected");
  app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
