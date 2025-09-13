const mongoose = require("mongoose");
const { Schema } = mongoose;

let user = new Schema({
  username: String,
});

module.exports = mongoose.model("User", user);
