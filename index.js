const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const bodyParser = require("body-parser");
const User = require("./schema/user");
const Exercise = require("./schema/exercise");

const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static("public"));
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

app.post("/api/users", async (req, res) => {
  console.log("req", req.body);
  const username = req.body.username;

  if (username) {
    const user = new User({ username });
    await user.save();
    return res.json(user);
  }
  return res.json({ error: "Username is required" });
});

app.get("/api/users", async (req, res) => {
  const users = await User.find({});
  return res.json(users);
});

app.post("/api/users/:_id/exercises", async (req, res) => {
  console.log("req.params", req.params);
  const body = req.body;
  const userId = req.params._id;
  const user = await User.findById(userId);
  if (user) {
    const exercise = new Exercise({
      description: body.description,
      duration: body.duration,
      date: body.date
        ? new Date(body.date).toISOString()
        : new Date().toISOString(),
      userId,
    });
    exercise.save();
    const result = {
      ...user.toObject(),
      description: body.description,
      duration: Number(body.duration),
      date: body.date
        ? new Date(body.date).toDateString()
        : new Date().toDateString(),
    };
    return res.json(result);
  }
  return res.json({ error: "error" });
});

app.get("/api/users/:_id/logs", async (req, res) => {
  const query = req.query;
  console.log("query", query);

  const { from, to, limit } = query;

  const filter = {};
  const userId = req.params._id;

  if (userId) {
    filter.userId = userId;
  }

  if (from) {
    filter.date = { $gt: new Date(from) };
  }

  if (to) {
    filter.date.$lt = new Date(to);
  }

  console.log("filter", filter);

  const userSelected = await User.findById(userId);

  // let queryData = Exercise.find(filter).select("-userId -_id");
  // if (limit) {
  //   queryData = exercises.limit(Number(limit));
  // }

  const exercises = await Exercise.find(filter)
    .select("-userId -_id")
    .limit(Number(limit) || 0);

  const exercisesConvert = exercises.map((exercise) => ({
    ...exercise.toObject(),
    date: exercise.date.toDateString(),
  }));

  const result = {
    ...userSelected.toObject(),
    count: exercisesConvert.length,
    log: exercisesConvert,
  };

  res.json(result);
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log("Your app is listening on port " + listener.address().port);
});
