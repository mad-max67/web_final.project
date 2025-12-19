const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const HOST = "127.0.0.1";
const PORT = 5173;
const jsonPath = path.join(__dirname, "countries.json");
const countries = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
app.use(express.static(path.join(__dirname, "../frontend")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.get("/countries", (req, res) => {
  const result = countries.map((c) => ({
    code: c.cca3,
    name: c.name?.common ?? "",
    region: c.region ?? "",
    capital: Array.isArray(c.capital) ? (c.capital[0] ?? "") : (c.capital ?? ""),
    area: c.area ?? 0,
    population: c.population ?? 0,
    flag: c.flag ?? "",
    translations: c.translations || {}
  }));

  res.json(result);
});

app.get("/countries/:code", (req, res) => {
  const code = String(req.params.code || "").toUpperCase();
  const country = countries.find((c) => String(c.cca3 || "").toUpperCase() === code);
  if (!country) return res.status(404).json({ error: "Country not found" });
  res.json({
    code: country.cca3,
    name: country.name?.common ?? "",
    officialName: country.name?.official ?? "",
    region: country.region ?? "",
    subregion: country.subregion ?? "",
    capital: Array.isArray(country.capital) ? (country.capital[0] ?? "") : (country.capital ?? ""),
    population: country.population ?? 0,
    area: country.area ?? 0,
    flag: country.flag ?? "",
    languages: country.languages ? Object.values(country.languages) : [],
    currencies: country.currencies ? Object.values(country.currencies).map(v => v.name) : [],
    timezones: country.timezones ?? []
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
