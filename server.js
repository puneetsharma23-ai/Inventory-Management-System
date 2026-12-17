const path = require("path");
const express = require("express");
const mysql = require("mysql2/promise");

const PORT = 8080;
const DB_HOST = "127.0.0.1";
const DB_PORT = 3306;
const DB_USER = "root";
const DB_PASSWORD = "";
const DB_NAME = "grocery_inventory";

async function main() {
  const pool = mysql.createPool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
  });

  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/api/products", async (req, res) => {
    try {
      const [rows] = await pool.query(
        "SELECT id, name, price, unit FROM products ORDER BY name"
      );
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to load products" });
    }
  });

  app.listen(PORT, () => {
    console.log("Grocery app is running.");
    console.log(`Open in your browser: http://localhost:${PORT}/`);
  });
}

main().catch(console.error);