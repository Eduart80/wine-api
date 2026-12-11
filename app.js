const path = require("path");
const express = require("express");
const inventoryRouter = require("./router/inventory");

// The app is built here and started in server.js, so tests can use it without opening a port.
const app = express();

app.use(express.json());
// The wine page (public/index.html) is served at /
app.use(express.static(path.join(__dirname, "public")));
app.use("/inventory", inventoryRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Body is not valid JSON" });
  }
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

module.exports = app;
