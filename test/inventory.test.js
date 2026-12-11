const request = require("supertest");
const { expect } = require("chai");
const app = require("../app");
const Inventory = require("../model/inventoryModel");

const goodWine = {
  name: "Fox Brook",
  date: 2019,
  color: "White",
  alcohol: 12,
  volume: 21,
  price: 16.52,
  grape: "White grape",
  origin: "California",
  address: "California",
  image: "https://example.com/bottle.jpg",
};
const missingId = "60ff8fb530aca20da0000000";

describe("Inventory API", () => {
  describe("POST /inventory", () => {
    it("creates a wine and returns 201", async () => {
      const res = await request(app).post("/inventory").send(goodWine).expect(201);
      expect(res.body).to.include({ name: "Fox Brook", date: 2019, color: "White", price: 16.52 });
      expect(res.body).to.include({ grape: "White grape", greap: "White grape", origin: "California" });
      expect(res.body._id).to.be.a("string");
      expect(res.body.created_Date).to.be.a("string");
      expect(res.body).not.to.have.property("__v");
    });

    it("accepts the stored field names greap and origine", async () => {
      const { grape, origin, ...rest } = goodWine;
      const res = await request(app).post("/inventory").send({ ...rest, greap: "Merlot", origine: "Tirane" }).expect(201);
      expect(res.body).to.include({ grape: "Merlot", origin: "Tirane" });
    });

    it("ignores fields that are not part of a wine", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, admin: true, created_Date: "1900-01-01" }).expect(201);
      expect(res.body).not.to.have.property("admin");
      expect(new Date(res.body.created_Date).getFullYear()).to.be.greaterThan(2000);
    });

    it("rejects a vintage year in the future", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, date: 9090 }).expect(400);
      expect(res.body.message).to.match(/date/);
    });

    it("rejects an unknown color", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, color: "blue" }).expect(400);
      expect(res.body.message).to.match(/color must be one of/);
    });

    it("rejects alcohol over 100% and a negative price", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, alcohol: 150, price: -1 }).expect(400);
      expect(res.body.message).to.match(/alcohol/).and.match(/price/);
    });

    it("rejects an image that is not a web link", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, image: "javascript:alert(1)" }).expect(400);
      expect(res.body.message).to.match(/image/);
    });

    it("rejects a number field sent as text", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, volume: "big" }).expect(400);
      expect(res.body.message).to.match(/volume/);
    });

    it("lists every missing required field", async () => {
      const res = await request(app).post("/inventory").send({}).expect(400);
      for (const text of ["name is required", "date (vintage year) is required", "color is required"]) {
        expect(res.body.message).to.include(text);
      }
    });

    it("rejects broken JSON", async () => {
      const res = await request(app)
        .post("/inventory")
        .set("Content-Type", "application/json")
        .send('{"name": ')
        .expect(400);
      expect(res.body.message).to.eq("Body is not valid JSON");
    });
  });

  describe("GET /inventory", () => {
    it("returns an empty list when there are no wines", async () => {
      const res = await request(app).get("/inventory").expect(200);
      expect(res.body).to.deep.eq([]);
    });

    it("returns all wines, newest first", async () => {
      await Inventory.create({ ...goodWine, name: "Old", created_Date: new Date("2020-01-01") });
      await Inventory.create({ ...goodWine, name: "New" });
      const res = await request(app).get("/inventory").expect(200);
      expect(res.body.map((w) => w.name)).to.deep.eq(["New", "Old"]);
    });

    it("reads old records as they are stored in wine2", async () => {
      await Inventory.collection.insertOne({
        name: "Rrush i bardh", date: 2019, color: "White", greap: "Rush i bardhe",
        origine: "California", price: 16.52, required: [], created_Date: new Date(),
      });
      const res = await request(app).get("/inventory").expect(200);
      expect(res.body[0]).to.include({ name: "Rrush i bardh", grape: "Rush i bardhe", origin: "California" });
      expect(res.body[0]).not.to.have.property("required");
    });
  });

  describe("GET /inventory/:id", () => {
    it("returns one wine", async () => {
      const wine = await Inventory.create(goodWine);
      const res = await request(app).get(`/inventory/${wine._id}`).expect(200);
      expect(res.body._id).to.eq(String(wine._id));
    });

    it("returns 404 for an id that does not exist", async () => {
      const res = await request(app).get(`/inventory/${missingId}`).expect(404);
      expect(res.body.message).to.eq("Nothing found inside inventory");
    });

    it("returns 400 for a badly formed id", async () => {
      await request(app).get("/inventory/not-an-id").expect(400);
    });
  });

  describe("PATCH /inventory/:id", () => {
    it("updates only the fields sent", async () => {
      const wine = await Inventory.create(goodWine);
      const res = await request(app).patch(`/inventory/${wine._id}`).send({ price: 19.99, grape: "Chardonnay" }).expect(200);
      expect(res.body).to.include({ name: "Fox Brook", price: 19.99, grape: "Chardonnay" });
    });

    it("validates the new values and keeps the old ones", async () => {
      const wine = await Inventory.create(goodWine);
      await request(app).patch(`/inventory/${wine._id}`).send({ date: 1234 }).expect(400);
      const saved = await Inventory.findById(wine._id);
      expect(saved.date).to.eq(2019);
    });

    it("returns 400 when there is nothing to update", async () => {
      const wine = await Inventory.create(goodWine);
      await request(app).patch(`/inventory/${wine._id}`).send({ flavor: "x" }).expect(400);
    });

    it("returns 404 for an id that does not exist", async () => {
      await request(app).patch(`/inventory/${missingId}`).send({ price: 10 }).expect(404);
    });
  });

  describe("DELETE /inventory/:id", () => {
    it("deletes a wine and returns 204", async () => {
      const wine = await Inventory.create(goodWine);
      await request(app).delete(`/inventory/${wine._id}`).expect(204);
      expect(await Inventory.findById(wine._id)).to.eq(null);
    });

    it("returns 404 for an id that does not exist", async () => {
      const res = await request(app).delete(`/inventory/${missingId}`).expect(404);
      expect(res.body.message).to.eq("Nothing found inside inventory");
    });
  });

  describe("web page", () => {
    it("serves the wine page at /", async () => {
      const res = await request(app).get("/").expect(200);
      expect(res.text).to.include("<title>Wine Inventory</title>");
    });

    it("serves the page script", async () => {
      await request(app).get("/app.js").expect(200).expect("Content-Type", /javascript/);
    });
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await request(app).get("/nope").expect(404);
    expect(res.body.message).to.eq("Route not found");
  });
});
