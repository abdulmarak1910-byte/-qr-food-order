const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { Pool } = require("pg");
const crypto = require("crypto");
const compression = require("compression");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  keepAlive: true
}) : null;

app.use(express.json({ limit: "30kb" }));
app.use(compression());
app.use(express.static(path.join(__dirname, "public"), { maxAge: "5m", etag: true }));

const menu = [
  {
    "id": "rl1",
    "name": "ชุดหม้อไฟต้มยำรวมมิตร",
    "price": 189,
    "category": "เมนูแนะนำ",
    "description": "เลือกเนื้อวัว / อาหารทะเล / หมู / ไก่",
    "options": [{"label":"เนื้อวัว","price":189},{"label":"อาหารทะเล","price":189},{"label":"หมู","price":189},{"label":"ไก่","price":189}]
  },
  {
    "id": "rl2",
    "name": "ชุดใหญ่หม้อไฟต้มยำ",
    "price": 499,
    "category": "เมนูแนะนำ",
    "description": "เลือกเนื้อวัว / อาหารทะเล / หมู / ไก่",
    "options": [{"label":"เนื้อวัว","price":499},{"label":"อาหารทะเล","price":499},{"label":"หมู","price":499},{"label":"ไก่","price":499}]
  },
  {
    "id": "rl3",
    "name": "หมูสามชั้น",
    "price": 100,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl4",
    "name": "เห็ดหอม (จาน)",
    "price": 150,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl5",
    "name": "ถั่วงอก",
    "price": 15,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl6",
    "name": "หมู (จาน)",
    "price": 100,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl7",
    "name": "ไก่ (จาน)",
    "price": 100,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl8",
    "name": "ไส้กรอก (จาน)",
    "price": 100,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl9",
    "name": "เส้นซินปอไฟพร้อมซอสถั่วเหลือง (จาน)",
    "price": 150,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl10",
    "name": "เนื้อวัว หมู ไก่ และอาหารทะเลรวม (จาน)",
    "price": 200,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl11",
    "name": "ผักรวม",
    "price": 100,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl12",
    "name": "วุ้นเส้น (จาน)",
    "price": 50,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl13",
    "name": "บะหมี่กึ่งสำเร็จรูป",
    "price": 30,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl14",
    "name": "ขนมจีน",
    "price": 40,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl15",
    "name": "วุ้นเส้นลวก",
    "price": 20,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl16",
    "name": "ไข่ดาว",
    "price": 20,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl17",
    "name": "ไข่เจียว",
    "price": 30,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl18",
    "name": "ข้าวสวย",
    "price": 20,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl19",
    "name": "ข้าวเหนียว",
    "price": 20,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl20",
    "name": "มะม่วงพร้อมพริกเกลือ",
    "price": 60,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl21",
    "name": "มะนาวหั่นชิ้น",
    "price": 60,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl22",
    "name": "มะเขือเทศหั่น",
    "price": 30,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl23",
    "name": "แคบหมู",
    "price": 30,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl24",
    "name": "ไข่ต้ม (ฟอง)",
    "price": 20,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl25",
    "name": "ไข่ดิบ (ฟอง)",
    "price": 20,
    "category": "เครื่องเคียง",
    "description": ""
  },
  {
    "id": "rl26",
    "name": "ต้มยำรวมเนื้อสัตว์และอาหารทะเล",
    "price": 200,
    "category": "ต้มยำและแกง",
    "description": "เลือกน้ำใส / น้ำข้น",
    "options": [{"label":"น้ำใส","price":200},{"label":"น้ำข้น","price":200}]
  },
  {
    "id": "rl27",
    "name": "ต้มยำกุ้ง",
    "price": 200,
    "category": "ต้มยำและแกง",
    "description": "เลือกน้ำใส / น้ำข้น",
    "options": [{"label":"น้ำใส","price":200},{"label":"น้ำข้น","price":200}]
  },
  {
    "id": "rl28",
    "name": "ต้มแซ่บหมูและเนื้อนุ่ม",
    "price": 200,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl29",
    "name": "ซุปเนื้ออิกันรสขม",
    "price": null,
    "category": "ต้มยำและแกง",
    "description": "ราคาตามขนาด"
  },
  {
    "id": "rl30",
    "name": "ต้มแซ่บกระดูกหมู",
    "price": 200,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl31",
    "name": "ต้มแซ่บรสเปรี้ยวเผ็ด",
    "price": 179,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl32",
    "name": "ต้มข่ากุ้ง",
    "price": 200,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl33",
    "name": "ต้มข่าไก่",
    "price": 179,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl34",
    "name": "แกงเขียวหวานไก่",
    "price": 179,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl35",
    "name": "แกงเขียวหวานหมู",
    "price": 179,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl36",
    "name": "แกงเขียวหวานเนื้อ",
    "price": 179,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl37",
    "name": "แกงจืดวุ้นเส้นหมูสับ",
    "price": 169,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl38",
    "name": "แกงจืดเต้าหู้หมูสับ",
    "price": 169,
    "category": "ต้มยำและแกง",
    "description": ""
  },
  {
    "id": "rl39",
    "name": "ข้าวผัดทะเล (เล็ก)",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl40",
    "name": "ข้าวผัดทะเล (ใหญ่)",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl41",
    "name": "ข้าวผัดเนื้อ",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl42",
    "name": "ข้าวผัดหมู",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl43",
    "name": "ข้าวผัดไก่",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl44",
    "name": "ข้าวผัดไข่",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl45",
    "name": "ผัดกะเพรารวมมิตรทะเลและเนื้อสัตว์",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl46",
    "name": "ผัดกะเพราทะเล",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl47",
    "name": "ผัดกะเพราเนื้อ",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl48",
    "name": "ผัดกะเพราไก่",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl49",
    "name": "ผัดกะเพราเครื่องในไก่",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl50",
    "name": "ผัดกะเพราหมูสามชั้น",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl51",
    "name": "ผัดกะเพรากุ้ง",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl52",
    "name": "ผัดกะเพราปลาหมึก",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl53",
    "name": "ผัดกะเพราหอยลาย",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl54",
    "name": "ผัดกะเพราไก่ (รายการที่ 2)",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl55",
    "name": "ข้าวหมูกระเทียม (ราคา 80)",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl56",
    "name": "ผัดผักรวมใส่หมู",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl57",
    "name": "ผัดผักกระเทียมใส่ไข่ (ราคาเริ่มต้น)",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": "เลือกขนาดและราคา",
    "options": [{"label":"ราคา 80 บาท","price":80},{"label":"ราคา 100 บาท","price":100}]
  },
  {
    "id": "rl58",
    "name": "ผัดทะเลพริกแกง",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl59",
    "name": "ไข่ผัดน้ำมันหอย",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl60",
    "name": "ข้าวไข่เจียวหมูสับ",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl61",
    "name": "ข้าวไข่ดาว 2 ฟอง",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl62",
    "name": "ข้าวต้มหมู / ไก่",
    "price": 60,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl63",
    "name": "ข้าวต้มกุ้ง / ปลาหมึก",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl64",
    "name": "ต้มจืดหมู / ไก่",
    "price": 60,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl65",
    "name": "ต้มยำทะเล",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl66",
    "name": "ผัดมาม่า (ราคาเริ่มต้น)",
    "price": 60,
    "category": "อาหารจานเดียว",
    "description": "เลือกขนาดและราคา",
    "options": [{"label":"ราคา 60 บาท","price":60},{"label":"ราคา 80 บาท","price":80},{"label":"ราคา 100 บาท","price":100}]
  },
  {
    "id": "rl67",
    "name": "มาม่าต้มยำรวมเครื่อง",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl68",
    "name": "มาม่าต้มยำสูตรดั้งเดิม",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl69",
    "name": "ผัดผักบุ้งกระเทียมพริก",
    "price": 60,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl70",
    "name": "ผัดกุ้งพริกแกง",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl71",
    "name": "ผัดไก่พริกแกง",
    "price": 80,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl72",
    "name": "ผัดหมูพริกแกง",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl73",
    "name": "ผัดเนื้อพริกแกง",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl74",
    "name": "ข้าวไก่กระเทียม",
    "price": 100,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl75",
    "name": "ข้าวหมูกระเทียม (ราคา 120)",
    "price": 120,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl76",
    "name": "ผัดไก่น้ำมันหอย",
    "price": 150,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl77",
    "name": "ผัดผักบุ้ง (ไม่รวมข้าว)",
    "price": 120,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl78",
    "name": "ผัดผักบุ้งน้ำมันหอย (ไม่รวมข้าว)",
    "price": 120,
    "category": "อาหารจานเดียว",
    "description": ""
  },
  {
    "id": "rl79",
    "name": "ส้มตำไทย (ราคา 70)",
    "price": 70,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl80",
    "name": "ส้มตำไทย (ราคา 80)",
    "price": 80,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl81",
    "name": "ตำถั่วฝักยาว",
    "price": 80,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl82",
    "name": "ส้มตำไข่เค็ม",
    "price": 150,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl83",
    "name": "ส้มตำกุ้งแห้ง",
    "price": 169,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl84",
    "name": "ส้มตำปูเค็ม",
    "price": 169,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl85",
    "name": "ตำแตงไข่เค็ม (ราคา 150)",
    "price": 150,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl86",
    "name": "ตำแตงไข่เค็ม (ราคา 159)",
    "price": 159,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl87",
    "name": "ตำข้าวโพดไข่เค็ม",
    "price": 159,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl88",
    "name": "ตำข้าวโพดไข่เค็มกุ้งแห้ง",
    "price": 159,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl89",
    "name": "ตำข้าวโพดปูเค็ม",
    "price": 179,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl90",
    "name": "ยำมะม่วงกุ้งแห้ง (ราคาเริ่มต้น)",
    "price": 80,
    "category": "ส้มตำ",
    "description": "เลือกขนาดและราคา",
    "options": [{"label":"ราคา 80 บาท","price":80},{"label":"ราคา 100 บาท","price":100}]
  },
  {
    "id": "rl91",
    "name": "ยำมะม่วงไข่เค็ม",
    "price": 129,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl92",
    "name": "ยำมะม่วงปูเค็ม",
    "price": 250,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl93",
    "name": "ชุดส้มตำรวม",
    "price": 300,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl94",
    "name": "ชุดส้มตำรวมพิเศษ",
    "price": 250,
    "category": "ส้มตำ",
    "description": ""
  },
  {
    "id": "rl95",
    "name": "กุ้งแช่น้ำปลารสแซ่บ",
    "price": 250,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl96",
    "name": "หมูมะนาว",
    "price": 150,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl97",
    "name": "ยำกุ้งสดรสแซ่บ",
    "price": 250,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl98",
    "name": "ยำปูม้ากุ้งสด",
    "price": 179,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl99",
    "name": "ยำหมูยอเวียดนาม",
    "price": 159,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl100",
    "name": "ยำทะเลรวม (ราคา 179)",
    "price": 179,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl101",
    "name": "ยำทะเลรวม (ราคา 159)",
    "price": 159,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl102",
    "name": "ยำวุ้นเส้นหมูสับ",
    "price": 159,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl103",
    "name": "ยำวุ้นเส้นทะเล",
    "price": 179,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl104",
    "name": "ยำมาม่าหมูสับ",
    "price": 159,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl105",
    "name": "ยำมาม่าทะเล",
    "price": 179,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl106",
    "name": "ยำปลาทูน่ากระป๋อง",
    "price": 150,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl107",
    "name": "ยำไข่เค็ม",
    "price": 179,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl108",
    "name": "ยำปูอัดน้ำข้น",
    "price": 150,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl109",
    "name": "ยำปูอัด",
    "price": 150,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl110",
    "name": "ยำเกี๊ยวลวกน้ำยำแซ่บ (ราคาเริ่มต้น)",
    "price": 200,
    "category": "ยำ",
    "description": "เลือกขนาดและราคา",
    "options": [{"label":"ราคา 200 บาท","price":200},{"label":"ราคา 250 บาท","price":250}]
  },
  {
    "id": "rl111",
    "name": "ยำปลาแอนโชวี่ตัวเล็ก",
    "price": 150,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl112",
    "name": "ยำแหนม",
    "price": 150,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl113",
    "name": "ยำมะม่วงกุ้งสด",
    "price": 179,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl114",
    "name": "ยำถั่วลิสงทอด",
    "price": 150,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl115",
    "name": "ยำเอ็นไก่กรอบ",
    "price": 169,
    "category": "ยำ",
    "description": ""
  },
  {
    "id": "rl116",
    "name": "เนื้อวัวย่าง",
    "price": 150,
    "category": "เมนูย่าง",
    "description": ""
  },
  {
    "id": "rl117",
    "name": "คอหมูย่าง",
    "price": 120,
    "category": "เมนูย่าง",
    "description": ""
  },
  {
    "id": "rl118",
    "name": "หมูย่าง",
    "price": 120,
    "category": "เมนูย่าง",
    "description": ""
  },
  {
    "id": "rl119",
    "name": "ปลาหมึกย่าง",
    "price": null,
    "category": "เมนูย่าง",
    "description": "ราคาตามขนาด"
  },
  {
    "id": "rl120",
    "name": "ลาบเนื้อ",
    "price": 159,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl121",
    "name": "ลาบหมู",
    "price": 150,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl122",
    "name": "ลาบเนื้อขมสูตรอิกัน",
    "price": 159,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl123",
    "name": "ยำเนื้อย่าง",
    "price": 159,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl124",
    "name": "ยำหมูย่าง",
    "price": 179,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl125",
    "name": "น้ำตกหมู",
    "price": 159,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl126",
    "name": "ยำหมูลวก (สูตร Yum Kai Moo)",
    "price": 179,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl127",
    "name": "ยำหมูลวกรสแซ่บ",
    "price": 179,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl128",
    "name": "ยำหมูลวกรสแซ่บ (รายการที่ 2)",
    "price": 179,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl129",
    "name": "ยำผ้าขี้ริ้วเนื้อ",
    "price": 159,
    "category": "ลาบและอาหารอีสาน",
    "description": ""
  },
  {
    "id": "rl130",
    "name": "เอ็นไก่ทอด",
    "price": 120,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl131",
    "name": "ปีกไก่ทอดกระเทียม",
    "price": 120,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl132",
    "name": "ปีกไก่ทอดน้ำปลา",
    "price": 120,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl133",
    "name": "ปีกไก่ทอดเกลือ",
    "price": 120,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl134",
    "name": "ไก่ทอดคลุกพริกเกลือ",
    "price": 159,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl135",
    "name": "หมูสามชั้นทอดน้ำปลา",
    "price": 139,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl136",
    "name": "หมูสามชั้นทอดกระเทียม",
    "price": 150,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl137",
    "name": "หมูสามชั้นคั่วพริกเกลือ",
    "price": 139,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl138",
    "name": "ซี่โครงหมูทอดกระเทียม (ราคา 120)",
    "price": 120,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl139",
    "name": "หมูทอดน้ำปลา",
    "price": 120,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl140",
    "name": "หมูทอดเกลือ",
    "price": 120,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl141",
    "name": "ซี่โครงหมูทอดกระเทียม (ราคา 150)",
    "price": 150,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl142",
    "name": "ซี่โครงหมูทอดเปรี้ยวหวาน",
    "price": 150,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl143",
    "name": "ปูนิ่มทอด",
    "price": 150,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl144",
    "name": "เนื้อแดดเดียวทอด",
    "price": 159,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl145",
    "name": "ปลาหมึกชุบแป้งทอด",
    "price": 159,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl146",
    "name": "ซี่โครงหมูหมักทอด",
    "price": 159,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl147",
    "name": "ไก่ทอดสไตล์เวียดนาม",
    "price": 100,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl148",
    "name": "หมูยอทอดเวียดนาม",
    "price": 100,
    "category": "เมนูทอด",
    "description": ""
  },
  {
    "id": "rl149",
    "name": "เฟรนช์ฟรายส์",
    "price": 80,
    "category": "ของทานเล่น",
    "description": ""
  },
  {
    "id": "rl150",
    "name": "นักเก็ตไก่",
    "price": 80,
    "category": "ของทานเล่น",
    "description": ""
  },
  {
    "id": "rl151",
    "name": "ถั่วลิสงทอด",
    "price": 80,
    "category": "ของทานเล่น",
    "description": ""
  },
  {
    "id": "rl152",
    "name": "เม็ดมะม่วงหิมพานต์",
    "price": 100,
    "category": "ของทานเล่น",
    "description": ""
  },
  {
    "id": "rl153",
    "name": "เกี๊ยวทอด",
    "price": 100,
    "category": "ของทานเล่น",
    "description": ""
  },
  {
    "id": "rl154",
    "name": "ปอเปี๊ยะทอด (กุ้ง / ไก่ / ผัก)",
    "price": 149,
    "category": "ของทานเล่น",
    "description": ""
  },
  {"id":"rl155","name":"Regency รีเจนซี่","price":580,"category":"Alcohol สุรา (ขวด)","description":"เลือกขนาดขวด","options":[{"label":"ขวดเล็ก (S)","price":580},{"label":"ขวดใหญ่ (L)","price":850}]},
  {"id":"rl156","name":"Sangsom แสงโสม","price":380,"category":"Alcohol สุรา (ขวด)","description":"เลือกขนาดขวด","options":[{"label":"ขวดเล็ก (S)","price":380},{"label":"ขวดใหญ่ (L)","price":580}]},
  {"id":"rl157","name":"Hong Thong หงษ์ทอง","price":350,"category":"Alcohol สุรา (ขวด)","description":"เลือกขนาดขวด","options":[{"label":"ขวดเล็ก (S)","price":350},{"label":"ขวดใหญ่ (L)","price":580}]},
  {"id":"rl158","name":"Leo ลีโอ","price":89,"category":"Beer เบียร์","description":"เลือกขนาด","options":[{"label":"เล็ก (S)","price":89},{"label":"ใหญ่ (L)","price":129}]},
  {"id":"rl159","name":"Chang ช้าง","price":89,"category":"Beer เบียร์","description":"เลือกขนาด","options":[{"label":"เล็ก (S)","price":89},{"label":"ใหญ่ (L)","price":119}]},
  {"id":"rl160","name":"Singha สิงห์","price":89,"category":"Beer เบียร์","description":"เลือกขนาด","options":[{"label":"เล็ก (S)","price":89},{"label":"ใหญ่ (L)","price":139}]},
  {"id":"rl161","name":"San Miguel แซนมิเกล","price":109,"category":"Beer เบียร์","description":""},
  {"id":"rl162","name":"Smirnoff Ice สเมอร์นอฟ ไอซ์","price":119,"category":"Beer เบียร์","description":""},
  {"id":"rl163","name":"Spy Red / Classic สไปร์ เรด / คลาสสิค","price":90,"category":"Beer เบียร์","description":""},
  {"id":"rl164","name":"Jack Daniel’s 0.7L","price":3500,"category":"Premium Spirits พรีเมียมสปิริต","description":"ขวด 0.7 ลิตร"},
  {"id":"rl165","name":"Absolut Vodka 0.7L","price":3000,"category":"Premium Spirits พรีเมียมสปิริต","description":"ขวด 0.7 ลิตร"},
  {"id":"rl166","name":"Premium Shots ช็อตพรีเมียม","price":200,"category":"Shots ช็อต","description":""},
  {"id":"rl167","name":"Tequila Shot ช็อตเตกีล่า","price":120,"category":"Shots ช็อต","description":""},
  {"id":"rl168","name":"Tequila Rose เตกีล่า โรส","price":120,"category":"Shots ช็อต","description":""},
  {"id":"rl169","name":"Jäger Bomb เยเกอร์บอมบ์","price":250,"category":"Shots ช็อต","description":""},
  {"id":"rl170","name":"Red Wine (Glass) ไวน์แดง (แก้ว)","price":180,"category":"Wine ไวน์ (แก้ว)","description":"ราคาต่อแก้ว"},
  {"id":"rl171","name":"White Wine (Glass) ไวน์ขาว (แก้ว)","price":180,"category":"Wine ไวน์ (แก้ว)","description":"ราคาต่อแก้ว"},
  {"id":"rl172","name":"Coke โค้ก","price":40,"category":"Soft Drinks เครื่องดื่มไม่มีแอลกอฮอล์","description":""},
  {"id":"rl173","name":"Soda โซดา","price":40,"category":"Soft Drinks เครื่องดื่มไม่มีแอลกอฮอล์","description":""},
  {"id":"rl174","name":"Sprite สไปรท์","price":40,"category":"Soft Drinks เครื่องดื่มไม่มีแอลกอฮอล์","description":""},
  {"id":"rl175","name":"Fanta เฟนต้า","price":40,"category":"Soft Drinks เครื่องดื่มไม่มีแอลกอฮอล์","description":""},
  {"id":"rl176","name":"Water น้ำเปล่า","price":30,"category":"Soft Drinks เครื่องดื่มไม่มีแอลกอฮอล์","description":""},
  {"id":"rl177","name":"Ice น้ำแข็ง","price":50,"category":"Soft Drinks เครื่องดื่มไม่มีแอลกอฮอล์","description":""},
  {"id":"rl178","name":"Red Bull เรดบูลล์","price":40,"category":"Soft Drinks เครื่องดื่มไม่มีแอลกอฮอล์","description":""},
  {"id":"rl179","name":"Sangsom Promotion แสงโสมเซต","price":1299,"category":"Promotion เซตโปรโมชัน","description":"โปรโมชันซื้อเหล้าขวด รับฟรีมิกเซอร์ Coke, Soda และ Ice"},
  {"id":"rl180","name":"Hong Thong Promotion หงษ์ทองเซต","price":1299,"category":"Promotion เซตโปรโมชัน","description":"โปรโมชันซื้อเหล้าขวด รับฟรีมิกเซอร์ Coke, Soda และ Ice"},
  {"id":"rl181","name":"Blend 285 Promotion เบลนด์ 285 เซต","price":1299,"category":"Promotion เซตโปรโมชัน","description":"โปรโมชันซื้อเหล้าขวด รับฟรีมิกเซอร์ Coke, Soda และ Ice"},
  {"id":"rl182","name":"Regency Promotion รีเจนซี่เซต","price":1699,"category":"Promotion เซตโปรโมชัน","description":"โปรโมชันซื้อเหล้าขวด รับฟรีมิกเซอร์ Coke, Soda และ Ice"},
  {"id":"rl183","name":"Singha Promotion สิงห์เซต (3 ขวด)","price":369,"category":"Promotion เซตโปรโมชัน","description":"เซต 3 ขวด"},
  {"id":"rl184","name":"Chang Promotion ช้างเซต (3 ขวด)","price":349,"category":"Promotion เซตโปรโมชัน","description":"เซต 3 ขวด"},
  {"id":"rl185","name":"Leo Promotion ลีโอเซต (3 ขวด)","price":349,"category":"Promotion เซตโปรโมชัน","description":"เซต 3 ขวด"}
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
  await pool.query("CREATE TABLE IF NOT EXISTS order_audit (id BIGSERIAL PRIMARY KEY, order_id BIGINT NOT NULL, action TEXT NOT NULL, actor TEXT NOT NULL DEFAULT 'admin', snapshot JSONB, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())");
}
function cleanOrder(input) {
  const table = Number(input.table);
  if (!Number.isInteger(table) || table < 1 || table > 20) throw new Error("หมายเลขโต๊ะไม่ถูกต้อง");
  if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 30) throw new Error("กรุณาเลือกอาหาร");
  const items = input.items.map(item => {
    const product = menu.find(m => m.id === item.id);
    const qty = Number(item.qty);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 20) throw new Error("รายการอาหารไม่ถูกต้อง");
    let selectedOption = null;
    let price = product.price;
    if (Array.isArray(product.options) && product.options.length) {
      const optionIndex = Number(item.optionIndex);
      if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= product.options.length) throw new Error("กรุณาเลือกตัวเลือกและราคาของ " + product.name);
      selectedOption = product.options[optionIndex];
      price = Number(selectedOption.price);
      if (!Number.isFinite(price) || price < 0) throw new Error("ราคาตัวเลือกไม่ถูกต้อง");
    } else if (item.optionIndex !== undefined && item.optionIndex !== null) {
      throw new Error("ตัวเลือกเมนูไม่ถูกต้อง");
    }
    return { id: product.id, name: product.name, option: selectedOption?.label || "", price: price == null ? null : price, pricePending: price == null, qty };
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

app.get("/api/menu", (req, res) => {
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  res.json(menu);
});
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
app.patch("/api/admin/orders/:id/confirm-price", requireAdmin, async (req, res) => {
  const itemIndex = Number(req.body.itemIndex);
  const price = Number(req.body.price);
  if (!Number.isInteger(itemIndex) || itemIndex < 0 || !Number.isFinite(price) || price <= 0 || price > 1000000) {
    return res.status(400).json({ error: "กรุณาระบุราคาที่ถูกต้อง" });
  }
  let order;
  if (pool) {
    const found = await pool.query("SELECT items FROM orders WHERE id=$1", [req.params.id]);
    if (!found.rowCount) return res.status(404).json({ error: "ไม่พบออเดอร์" });
    const items = found.rows[0].items;
    if (!items[itemIndex] || !items[itemIndex].pricePending) return res.status(400).json({ error: "รายการนี้ไม่ได้รอยืนยันราคา" });
    items[itemIndex].price = price;
    items[itemIndex].pricePending = false;
    const saved = await pool.query("UPDATE orders SET items=$1 WHERE id=$2 RETURNING id", [JSON.stringify(items), req.params.id]);
    order = saved.rows[0];
  } else {
    order = memoryOrders.find(o => String(o.id) === String(req.params.id));
    if (!order) return res.status(404).json({ error: "ไม่พบออเดอร์" });
    if (!order.items[itemIndex] || !order.items[itemIndex].pricePending) return res.status(400).json({ error: "รายการนี้ไม่ได้รอยืนยันราคา" });
    order.items[itemIndex].price = price;
    order.items[itemIndex].pricePending = false;
  }
  io.emit("orders:update", await allOrders());
  res.json({ ok: true });
});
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

app.patch("/api/admin/orders/:id/edit", requireAdmin, async (req, res) => {
  try {
    const table = Number(req.body.table);
    const note = String(req.body.note || "").trim().slice(0, 300);
    const incoming = req.body.items;
    if (!Number.isInteger(table) || table < 1 || table > 20) return res.status(400).json({ error: "หมายเลขโต๊ะต้องอยู่ระหว่าง 1–20" });
    if (!Array.isArray(incoming) || incoming.length < 1 || incoming.length > 30) return res.status(400).json({ error: "ออเดอร์ต้องมีอาหารอย่างน้อย 1 รายการ" });
    const items = incoming.map(item => {
      const name = String(item.name || "").trim().slice(0, 120);
      const option = String(item.option || "").trim().slice(0, 120);
      const qty = Number(item.qty);
      const price = item.price === "" || item.price === null || item.price === undefined ? null : Number(item.price);
      if (!name || !Number.isInteger(qty) || qty < 1 || qty > 99 || (price !== null && (!Number.isFinite(price) || price < 0 || price > 1000000))) throw new Error("กรุณาตรวจสอบชื่ออาหาร จำนวน และราคา");
      return { id: String(item.id || ""), name, option, qty, price, pricePending: price === null };
    });
    if (pool) {
      const found = await pool.query("SELECT id, table_no AS table, items, note, status, created_at FROM orders WHERE id=$1", [req.params.id]);
      if (!found.rowCount) return res.status(404).json({ error: "ไม่พบออเดอร์" });
      await pool.query("INSERT INTO order_audit (order_id, action, snapshot) VALUES ($1, 'edit', $2)", [req.params.id, JSON.stringify(found.rows[0])]);
      await pool.query("UPDATE orders SET table_no=$1, items=$2, note=$3 WHERE id=$4", [table, JSON.stringify(items), note, req.params.id]);
    } else {
      const order = memoryOrders.find(o => String(o.id) === String(req.params.id));
      if (!order) return res.status(404).json({ error: "ไม่พบออเดอร์" });
      order.table = table; order.items = items; order.note = note;
    }
    io.emit("orders:update", await allOrders());
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message || "แก้ไขออเดอร์ไม่สำเร็จ" });
  }
});
app.delete("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  try {
    if (pool) {
      const found = await pool.query("SELECT id, table_no AS table, items, note, status, created_at FROM orders WHERE id=$1", [req.params.id]);
      if (!found.rowCount) return res.status(404).json({ error: "ไม่พบออเดอร์" });
      await pool.query("INSERT INTO order_audit (order_id, action, snapshot) VALUES ($1, 'delete', $2)", [req.params.id, JSON.stringify(found.rows[0])]);
      await pool.query("DELETE FROM orders WHERE id=$1", [req.params.id]);
    } else {
      const index = memoryOrders.findIndex(o => String(o.id) === String(req.params.id));
      if (index < 0) return res.status(404).json({ error: "ไม่พบออเดอร์" });
      memoryOrders.splice(index, 1);
    }
    io.emit("orders:update", await allOrders());
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "ลบออเดอร์ไม่สำเร็จ" });
  }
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
