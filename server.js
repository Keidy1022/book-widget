// server.js (CommonJS)
const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/sheet", async (req, res) => {
  try {
    const { link } = req.body;
    if (!link) return res.status(400).json({ error: "No link provided" });

    // 스프레드시트 ID 추출
    const match = link.match(/\/d\/(.*?)\//);
    if (!match) return res.status(400).json({ error: "Invalid Google Sheet link" });
    const sheetId = match[1];

    // CSV URL 가져오기
    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`;
    const apiRes = await fetch(csvUrl);
    if (!apiRes.ok) return res.status(502).json({ error: "Failed to fetch sheet" });
    const csvText = await apiRes.text();

    // 단순 파싱 (CSV 내부에 쉼표가 있는 값은 이 단순 파서에서 깨질 수 있음)
    const rows = csvText.split("\n").map(r => r.split(","));

    // E2,F2,G2 -> rows[1][4], rows[1][5], rows[1][6]
    const books = (rows[1] && rows[1][4]) ? rows[1][4].trim() : null;
    const pages = (rows[1] && rows[1][5]) ? rows[1][5].trim() : null;
    const thickness = (rows[1] && rows[1][6]) ? rows[1][6].trim() : null;

    res.json({ books, pages, thickness });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
