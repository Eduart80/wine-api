const mongoose = require("mongoose");

const COLORS = ["red", "white", "rose", "sparkling", "dessert", "orange"];
const OLDEST_YEAR = 1800;

const text = (label, max = 200) => ({
  type: String,
  trim: true,
  maxlength: [max, `${label} is too long (max ${max})`],
});

const number = (label, min, max) => ({
  type: Number,
  min: [min, `${label} must be at least ${min}`],
  max: [max, `${label} must be at most ${max}`],
});

// Field names match the records already in the wine2 database.
const inventorySchema = new mongoose.Schema(
  {
    name: { ...text("name", 100), required: [true, "name is required"] },
    // vintage year
    date: {
      type: Number,
      required: [true, "date (vintage year) is required"],
      validate: {
        validator: (y) => Number.isInteger(y) && y >= OLDEST_YEAR && y <= new Date().getFullYear(),
        message: (p) => `date must be a year from ${OLDEST_YEAR} to this year (got ${p.value})`,
      },
    },
    color: {
      ...text("color", 30),
      required: [true, "color is required"],
      validate: {
        validator: (c) => COLORS.includes(String(c).toLowerCase()),
        message: `color must be one of: ${COLORS.join(", ")}`,
      },
    },
    alcohol: number("alcohol", 0, 100), // percent
    volume: number("volume", 0, 10000), // oz
    price: number("price", 0, 1000000),
    image: {
      ...text("image", 2000),
      validate: {
        validator: (u) => !u || /^https?:\/\/\S+$/i.test(u),
        message: "image must be an http(s) link",
      },
    },
    greap: { ...text("grape", 100), alias: "grape" },
    information: text("information", 1000),
    origine: { ...text("origin", 100), alias: "origin" },
    address: text("address", 200),
    healthWarning: text("healthWarning", 500),
    created_Date: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.id;
        delete ret.required; // leftover key on some old records
        return ret;
      },
    },
  }
);

// Keeps the collection the old model name created, so existing wines show up.
const Inventory = mongoose.model("Inventory", inventorySchema, "inventoryschemas");

module.exports = Inventory;
module.exports.COLORS = COLORS;
module.exports.FIELDS = [
  "name", "date", "color", "alcohol", "volume", "price", "image",
  "greap", "information", "origine", "address", "healthWarning",
];
