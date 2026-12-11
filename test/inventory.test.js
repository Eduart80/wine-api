const request = require("supertest");
const { expect } = require("chai");
const app = require("../app");
const Inventory = require("../model/inventoryModel");

const goodWine = { name: "Shato", wine: "Red", year: 2010, origin: "Terra" };
const missingId = "60ff8fb530aca20da0000000";

describe("Inventory API", () => {
  describe("POST /inventory", () => {
    it("creates a wine and returns 201", async () => {
      const res = await request(app).post("/inventory").send(goodWine).expect(201);
      expect(res.body).to.include({ name: "Shato", wine: "red", year: 2010, origin: "Terra", origine: "Terra" });
      expect(res.body._id).to.be.a("string");
      expect(res.body.inventoryDate).to.be.a("string");
      expect(res.body).not.to.have.property("__v");
    });

    it("still accepts the old field name origine", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, origin: undefined, origine: "Tirane" }).expect(201);
      expect(res.body.origin).to.eq("Tirane");
    });

    it("ignores fields that are not part of a wine", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, admin: true, inventoryDate: "1900-01-01" }).expect(201);
      expect(res.body).not.to.have.property("admin");
      expect(new Date(res.body.inventoryDate).getFullYear()).to.be.greaterThan(2000);
    });

    it("rejects a year in the future", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, year: 9090 }).expect(400);
      expect(res.body.message).to.match(/year/);
    });

    it("rejects a year that is not a number", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, year: "old" }).expect(400);
      expect(res.body.message).to.match(/year/);
    });

    it("rejects an unknown wine type", async () => {
      const res = await request(app).post("/inventory").send({ ...goodWine, wine: "blue" }).expect(400);
      expect(res.body.message).to.match(/wine must be one of/);
    });

    it("lists every missing field", async () => {
      const res = await request(app).post("/inventory").send({}).expect(400);
      for (const field of ["name", "wine", "year", "origin"]) {
        expect(res.body.message).to.include(`${field} is required`);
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
      await Inventory.create({ ...goodWine, name: "Old", inventoryDate: new Date("2020-01-01") });
      await Inventory.create({ ...goodWine, name: "New" });
      const res = await request(app).get("/inventory").expect(200);
      expect(res.body.map((w) => w.name)).to.deep.eq(["New", "Old"]);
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
      const res = await request(app).patch(`/inventory/${wine._id}`).send({ year: 2015 }).expect(200);
      expect(res.body).to.include({ name: "Shato", year: 2015 });
    });

    it("validates the new values", async () => {
      const wine = await Inventory.create(goodWine);
      await request(app).patch(`/inventory/${wine._id}`).send({ year: 1234 }).expect(400);
      const saved = await Inventory.findById(wine._id);
      expect(saved.year).to.eq(2010);
    });

    it("returns 400 when there is nothing to update", async () => {
      const wine = await Inventory.create(goodWine);
      await request(app).patch(`/inventory/${wine._id}`).send({ color: "x" }).expect(400);
    });

    it("returns 404 for an id that does not exist", async () => {
      await request(app).patch(`/inventory/${missingId}`).send({ year: 2015 }).expect(404);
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

  it("returns 404 JSON for unknown routes", async () => {
    const res = await request(app).get("/nope").expect(404);
    expect(res.body.message).to.eq("Route not found");
  });
});
