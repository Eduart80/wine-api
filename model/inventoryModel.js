const mongoose = require("mongoose");

const WINE_TYPES = ["red", "white", "rose", "sparkling", "dessert", "fortified"];
const OLDEST_YEAR = 1800;

const inventorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
      minlength: [1, "name cannot be empty"],
      maxlength: [100, "name is too long (max 100)"],
    },
    wine: {
      type: String,
      required: [true, "wine is required"],
      trim: true,
      lowercase: true,
      enum: {
        values: WINE_TYPES,
        message: `wine must be one of: ${WINE_TYPES.join(", ")}`,
      },
    },
    year: {
      type: Number,
      required: [true, "year is required"],
      validate: {
        validator: (y) => Number.isInteger(y) && y >= OLDEST_YEAR && y <= new Date().getFullYear(),
        message: (p) => `year must be a whole number from ${OLDEST_YEAR} to this year (got ${p.value})`,
      },
    },
    // Stored as "origine" so existing records keep working; "origin" is accepted and returned too.
    origine: {
      type: String,
      required: [true, "origin is required"],
      trim: true,
      maxlength: [100, "origin is too long (max 100)"],
      alias: "origin",
    },
    inventoryDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.id;
        return ret;
      },
    },
  }
);

// Third argument keeps the collection the old model name created, so no data is lost.
const Inventory = mongoose.model("Inventory", inventorySchema, "inventoryschemas");

module.exports = Inventory;
module.exports.WINE_TYPES = WINE_TYPES;
