const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
const path = require("node:path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT || 5432)
});

app.get("/api/test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "PostgreSQL connected successfully!",
      time: result.rows[0].now
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Database connection failed"
    });
  }
});

const server = app.listen(5000, () => {
  console.log("Backend running on port 5000");
});

const closeServer = () => {
  server.close(() => pool.end());
};

process.on("SIGINT", closeServer);
process.on("SIGTERM", closeServer);
