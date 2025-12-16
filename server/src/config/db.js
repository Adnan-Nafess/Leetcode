const mongoose = require("mongoose");

async function db() {
  await mongoose.connect(process.env.URL);
}

module.exports = db;