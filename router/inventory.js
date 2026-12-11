const express = require("express");
const mongoose = require("mongoose");
const Inventory = require("../model/inventoryModel");

const router = express.Router();

// Only these fields can be set from a request; anything else in the body is ignored.
function pickFields(body = {}) {
  const fields = {};
  for (const key of ["name", "wine", "year"]) {
    if (body[key] !== undefined) fields[key] = body[key];
  }
  const origin = body.origin !== undefined ? body.origin : body.origine;
  if (origin !== undefined) fields.origine = origin;
  return fields;
}

function validationMessage(err) {
  if (err.name === "ValidationError") {
    return Object.values(err.errors)
      .map((e) => (e.name === "CastError" ? `${e.path} has the wrong type` : e.message))
      .join("; ");
  }
  return null;
}

// Loads the item for /:id routes, or answers 400/404 itself.
async function loadItem(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid id" });
  }
  const item = await Inventory.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ message: "Nothing found inside inventory" });
  }
  res.locals.item = item;
  next();
}

// GET all
router.get("/", async (req, res) => {
  const items = await Inventory.find().sort({ inventoryDate: -1 });
  res.json(items);
});

// GET one
router.get("/:id", loadItem, (req, res) => {
  res.json(res.locals.item);
});

// POST one
router.post("/", async (req, res) => {
  try {
    const item = await Inventory.create(pickFields(req.body));
    res.status(201).json(item);
  } catch (err) {
    const message = validationMessage(err);
    if (message) return res.status(400).json({ message });
    throw err;
  }
});

// PATCH by id
router.patch("/:id", loadItem, async (req, res) => {
  const fields = pickFields(req.body);
  if (Object.keys(fields).length === 0) {
    return res.status(400).json({ message: "Nothing to update: send name, wine, year or origin" });
  }
  const item = res.locals.item;
  item.set(fields);
  try {
    res.json(await item.save());
  } catch (err) {
    const message = validationMessage(err);
    if (message) return res.status(400).json({ message });
    throw err;
  }
});

// DELETE one
router.delete("/:id", loadItem, async (req, res) => {
  await res.locals.item.deleteOne();
  res.status(204).end();
});

module.exports = router;
