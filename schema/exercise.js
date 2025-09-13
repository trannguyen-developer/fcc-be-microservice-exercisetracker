const mongoose = require("mongoose");
const { Schema } = mongoose;

let exercise = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("exercise", exercise);
