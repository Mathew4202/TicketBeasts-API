// server.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const eventsRouter = require("./routes/events");
const purchasesRouter = require("./routes/purchases");

const app = express();
const port = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  res.send("OK");
});

// API routes
app.use("/api/events", eventsRouter);
app.use("/api/purchases", purchasesRouter);

// simple error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
