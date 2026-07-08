const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Skill = require("./model");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/skilljournal")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log(err));

// CREATE
app.post("/skills", async (req, res) => {
  try {
    const skill = await Skill.create(req.body);
    res.json(skill);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// READ
app.get("/skills", async (req, res) => {
  const skills = await Skill.find();
  res.json(skills);
});

// UPDATE
app.put("/skills/:id", async (req, res) => {
  const skill = await Skill.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(skill);
});

// DELETE
app.delete("/skills/:id", async (req, res) => {
  await Skill.findByIdAndDelete(req.params.id);
  res.json({ message: "Skill Deleted" });
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});