// Starts a throwaway in-memory MongoDB for the tests, so no real database or running server is needed.
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongo;

exports.mochaHooks = {
  async beforeAll() {
    // First start on Windows can be slow while antivirus scans the new mongod binary.
    mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
    await mongoose.connect(mongo.getUri());
  },
  async afterEach() {
    await mongoose.connection.db.dropDatabase();
  },
  async afterAll() {
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  },
};
