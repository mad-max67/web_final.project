const API_URL = "/countries";
let allCountries = [];
let searchEl = document.getElementById("search");
let regionEl = document.getElementById("region");
let sortEl = document.getElementById("sort");
let countriesEl = document.getElementById("countries");
let statsEl = document.getElementById("stats");
let detailsEl = document.getElementById("details");
let themeBtn = document.getElementById("themeBtn");
let viewBtn = document.getElementById("viewBtn");
let currentView = "list";

function formatNumber(n) {
  if (!n) return "0";
  return Number(n).toLocaleString();
}

function renderStats(list) {
  let totalPop = 0;
  for (let i = 0; i < list.length; i++) {
    totalPop += list[i].population || 0;
  }
  statsEl.textContent =
    "Shown: " + list.length + " / " + allCountries.length +
    " | Total population (shown): " + formatNumber(totalPop);
}

function renderCountries(list) {
  countriesEl.innerHTML = "";
  for (let i = 0; i < list.length; i++) {
    let c = list[i];
    let row = document.createElement("div");
    row.className = "row";
    row.textContent =
      (c.flag || "🏳️") + " " +
      c.name + " | " +
      (c.capital || "-") + " | " +
      (c.region || "-") + " | " +
      formatNumber(c.population);

    row.style.cursor = "pointer";
    row.addEventListener("click", function () {
      showCountryDetails(c.code);
    });

    countriesEl.appendChild(row);
  }
}

function applyFiltersAndRender() {
  let result = [];
  let searchText = searchEl.value.toLowerCase();

  for (let i = 0; i < allCountries.length; i++) {
    let c = allCountries[i];

    if (regionEl.value !== "ALL") {
      if (c.region !== regionEl.value) {
        continue;
      }
    }
    if (!c.name.toLowerCase().includes(searchText)) {
      continue;
    }
    result.push(c);
  }
  let sortValue = sortEl.value;
  if (sortValue === "NAME_ASC") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortValue === "NAME_DESC") {
    result.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortValue === "POP_DESC") {
    result.sort((a, b) => (b.population || 0) - (a.population || 0));
  } else if (sortValue === "POP_ASC") {
    result.sort((a, b) => (a.population || 0) - (b.population || 0));
  }
  renderCountries(result);
  renderStats(result);
}

function fillRegionOptions(countries) {
  let regions = {};
  for (let i = 0; i < countries.length; i++) {
    if (countries[i].region) {
      regions[countries[i].region] = true;
    }
  }
  regionEl.innerHTML = "";
  let optAll = document.createElement("option");
  optAll.value = "ALL";
  optAll.textContent = "All regions";
  regionEl.appendChild(optAll);
  for (let r in regions) {
    let opt = document.createElement("option");
    opt.value = r;
    opt.textContent = r;
    regionEl.appendChild(opt);
  }
}

async function showCountryDetails(code) {
  try {
    detailsEl.style.display = "block";
    detailsEl.textContent = "Loading";
    let res = await fetch("/countries/" + code);
    if (!res.ok) {
      detailsEl.textContent = "No details found";
      return;
    }
    let c = await res.json();
    detailsEl.innerHTML =
      "<div><b>" + (c.flag || "") + " " + (c.name || "") + "</b> (" + (c.code || "") + ")</div>" +
      "<div><b>Official name:</b> " + (c.officialName || "-") + "</div>" +
      "<div><b>Region:</b> " + (c.region || "-") + "</div>" +
      "<div><b>Subregion:</b> " + (c.subregion || "-") + "</div>" +
      "<div><b>Capital:</b> " + (c.capital || "-") + "</div>" +
      "<div><b>Population:</b> " + formatNumber(c.population) + "</div>" +
      "<div><b>Area:</b> " + formatNumber(c.area) + " km²</div>" +
      "<div><b>Languages:</b> " + (c.languages && c.languages.length ? c.languages.join(", ") : "-") + "</div>" +
      "<div><b>Currencies:</b> " + (c.currencies && c.currencies.length ? c.currencies.join(", ") : "-") + "</div>" +
      "<div><b>Timezones:</b> " + (c.timezones && c.timezones.length ? c.timezones.join(", ") : "-") + "</div>" +
      "<button id='closeDetails'>Close</button>";
    document.getElementById("closeDetails").addEventListener("click", function () {
      detailsEl.style.display = "none";
      detailsEl.innerHTML = "";
    });
  } catch (e) {
    console.log("Error:", e);
    detailsEl.style.display = "block";
    detailsEl.textContent = "Error loading";
  }
}

async function load() {
  try {
    let res = await fetch(API_URL);
    let data = await res.json();
    allCountries = data;
    allCountries.sort((a, b) => a.name.localeCompare(b.name));
    fillRegionOptions(allCountries);
    applyFiltersAndRender();
  } catch (e) {
    console.log("Error:", e);
    countriesEl.textContent = "Failed дщфвштп";
  }
}
searchEl.addEventListener("input", applyFiltersAndRender);
regionEl.addEventListener("change", applyFiltersAndRender);
sortEl.addEventListener("change", applyFiltersAndRender);
function updateThemeButton() {
    if (document.body.classList.contains("dark")) {
      themeBtn.textContent = "Light mode";
    } else {
      themeBtn.textContent = "Dark mode";
    }
  }
  let savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
  }
  updateThemeButton();
  themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
      localStorage.setItem("theme", "dark");
    } else {
      localStorage.setItem("theme", "light");
    }
    updateThemeButton();
  });  
  function hasTranslationMatch(country, searchText) {
    if (!country.translations) return false;
  
    for (let key in country.translations) {
      let t = country.translations[key];
      if (!t) continue;
  
      for (let k in t) {
        let val = t[k];
        if (val && String(val).toLowerCase().includes(searchText)) {
          return true;
        }
      }
    }
    return false;
  }  
  countriesEl.classList.add("list");
  viewBtn.addEventListener("click", function () {
    if (currentView === "list") {
      currentView = "cards";
      countriesEl.classList.remove("list");
      countriesEl.classList.add("cards");
      viewBtn.textContent = "List view";
    } else {
      currentView = "list";
      countriesEl.classList.remove("cards");
      countriesEl.classList.add("list");
      viewBtn.textContent = "Cards view";
    }
  });  
load();
