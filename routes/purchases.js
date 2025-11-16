// routes/purchases.js
const express = require("express");
const { getPool, sql } = require("../db");

const router = express.Router();

// POST /api/purchases  -> create purchase
// routes/purchases.js
router.post("/", async (req, res) => {
  try {
    const {
      eventId,
      quantity,
      customerName,
      email,
      creditCardNumber,
    } = req.body;

    if (!eventId || !quantity || !creditCardNumber) {
      return res.status(400).json({
        error: "eventId, quantity, and creditCardNumber are required",
      });
    }

    const id = parseInt(eventId, 10);
    const qty = parseInt(quantity, 10);
    if (Number.isNaN(id) || Number.isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: "Invalid eventId or quantity" });
    }

    const pool = await getPool();

    const eventResult = await pool
      .request()
      .input("id", sql.Int, id)
      .query("SELECT Id FROM Sports WHERE Id = @id");

    if (eventResult.recordset.length === 0) {
      return res.status(400).json({ error: "Event does not exist" });
    }

    const last4 = creditCardNumber.slice(-4);

    const insert = await pool
      .request()
      .input("eventId", sql.Int, id)
      .input("qty", sql.Int, qty)
      .input("customerName", sql.NVarChar(200), customerName || null)
      .input("email", sql.NVarChar(200), email || null)
      .input("last4", sql.Char(4), last4)
      .query(`
        INSERT INTO Purchases (EventId, Quantity, CustomerName, Email, CreditCardLast4, CreatedAt)
        OUTPUT INSERTED.*
        VALUES (@eventId, @qty, @customerName, @email, @last4, SYSDATETIMEOFFSET())
      `);

    res.status(201).json(insert.recordset[0]);
  } catch (err) {
    console.error("Purchase error:", err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
