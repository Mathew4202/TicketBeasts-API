// routes/events.js
const express = require("express");
const { getPool, sql } = require("../db");

const router = express.Router();

// GET /api/events  -> all upcoming events
router.get("/", async (req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT Id, Title, Description, EventDateTime, Location, ImagePath
      FROM Sports
      WHERE EventDateTime >= SYSDATETIMEOFFSET()
      ORDER BY EventDateTime ASC
    `);
    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id/purchases
router.get("/:id/purchases", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("eventId", sql.Int, id)
      .query(`
        SELECT Id, EventId, Quantity, CustomerName, Email, CreditCardLast4, CreatedAt
        FROM Purchases
        WHERE EventId = @eventId
        ORDER BY CreatedAt DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
});



// GET /api/events/:id  -> single event
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, id)
      .query("SELECT * FROM Sports WHERE Id = @id");

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
