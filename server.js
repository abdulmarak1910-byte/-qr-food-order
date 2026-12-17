const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { Pool } = require("pg");
const crypto = require("crypto");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false }
}) : null;

app.use(express.json({ limit: "30kb" }));
app.use(express.static(path.join(__dirname, "public")));

const menu = [
  { id: "m1", name: "ข้าวกะเพราไก่", price: 65, category: "อาหารจานเดียว", description: "ผัดกะเพราหอม ๆ" },
  { id: "m2", name: "ข้าวกะเพราหมู", price: 65, category: "อาหารจานเดียว", description: "เลือกความเผ็ดได้" },
  { id: "m3", name: "ข้าวผัด", price: 60, category: "อาหารจานเดียว", description: "ข้าวผัดไข่" },
  { id: "m4", name: "ไข่เจียว", price: 40, category: "กับข้าว", description: "ไข่เจียวร้อน ๆ" },
  { id: "m5", name: "เฟรนช์ฟรายส์", price: 79, category: "ของทานเล่น", description: "ทอดกรอบ" },
  { id: "m6", name: "น้ำเปล่า", price: 15, category: "เครื่องดื่ม", description: "ขวด" },
  { id: "m7", name: "น้ำอัดลม", price: 25, category: "เครื่องดื่ม", description: "เย็นสดชื่น" }
];
const memoryOrders = [];
const sessions = new Set();

async function initDb() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id BIGSERIAL PRIMARY KEY,
      table_no INTEGER NOT NULL CHECK (table_no BETWEEN 1 AND 20),
      items JSONB NOT NULL,
      note TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}
function cleanOrder(input) {
  const table = Number(input.table);
  if (!Number.isInteger(table) || table < 1 || table > 20) throw new Error("หมายเลขโต๊ะไม่ถูกต้อง");
  if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 30) throw new Error("กรุณาเลือกอาหาร");
  const items = input.items.map(item => {
    const product = menu.find(m => m.id === item.id);
    const qty = Number(item.qty);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 20) throw new Error("รายการอาหารไม่ถูกต้อง");
    return { id: product.id, name: product.name, price: product.price, qty };
  });
  const note = String(input.note || "").trim().slice(0, 300);
  return { table, items, note };
}
async function allOrders() {
  if (pool) {
    const { rows } = await pool.query("SELECT id, table_no AS table, items, note, status, created_at FROM orders ORDER BY created_at DESC LIMIT 200");
    return rows;
  }
  return [...memoryOrders].reverse();
}
function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, "") || req.cookies?.admin;
  if (!token || !sessions.has(token)) return res.status(401).json({ error: "กรุณาเข้าสู่ระบบผู้ดูแล" });
  next();
}

app.get("/api/menu", (req, res) => res.json(menu));
app.post("/api/orders", async (req, res) => {
  try {
    const order = cleanOrder(req.body);
    let saved;
    if (pool) {
      const result = await pool.query(
        "INSERT INTO orders (table_no, items, note) VALUES ($1, $2, $3) RETURNING id, table_no AS table, items, note, status, created_at",
        [order.table, JSON.stringify(order.items), order.note]
      );
      saved = result.rows[0];
    } else {
      saved = { id: Date.now(), table: order.table, items: order.items, note: order.note, status: "new", created_at: new Date().toISOString() };
      memoryOrders.push(saved);
    }
    io.emit("orders:update", await allOrders());
    res.status(201).json({ ok: true, orderId: saved.id });
  } catch (err) {
    res.status(400).json({ error: err.message || "ไม่สามารถรับออเดอร์ได้" });
  }
});
app.post("/api/admin/login", (req, res) => {
  if (!ADMIN_PASSWORD) return res.status(503).json({ error: "ยังไม่ได้ตั้งค่า ADMIN_PASSWORD ใน Environment" });
  if (String(req.body.password || "") !== ADMIN_PASSWORD) return res.status(401).json({ error: "รหัสผ่านไม่ถูกต้อง" });
  const token = crypto.randomBytes(32).toString("hex");
  sessions.add(token);
  res.json({ ok: true, token });
});
app.get("/api/admin/orders", requireAdmin, async (req, res) => res.json(await allOrders()));
app.patch("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  const status = req.body.status;
  if (!["new", "preparing", "done"].includes(status)) return res.status(400).json({ error: "สถานะไม่ถูกต้อง" });
  let updated;
  if (pool) {
    const result = await pool.query(
      "UPDATE orders SET status=$1 WHERE id=$2 RETURNING id", [status, req.params.id]
    );
    updated = result.rowCount > 0;
  } else {
    const order = memoryOrders.find(o => String(o.id) === String(req.params.id));
    if (order) { order.status = status; updated = true; }
  }
  if (!updated) return res.status(404).json({ error: "ไม่พบออเดอร์" });
  io.emit("orders:update", await allOrders());
  res.json({ ok: true });
});
app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));
io.on("connection", socket => {
  socket.on("admin:watch", async token => {
    if (sessions.has(token)) socket.emit("orders:update", await allOrders());
  });
});
(async () => {
  try {
    await initDb();
    server.listen(PORT, () => console.log(`QR Food Order running on port ${PORT}${pool ? " with PostgreSQL" : " (memory mode: configure DATABASE_URL for persistence)"}`));
  } catch (err) {
    console.error("Database initialization failed:", err);
    process.exit(1);
  }
})();
