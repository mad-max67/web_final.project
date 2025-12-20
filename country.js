function getCode() {
    var params = new URLSearchParams(window.location.search);
    return params.get("code");
  }
  
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }
  
  function setHtml(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }
  
  async function loadCountry() {
    var code = getCode();
  
    if (!code) {
      setText("countryName", "No country selected");
      setText("countryDetails", "Open like: country.html?code=DEU");
      return;
    }
    setText("countryName", "Loading...");
    setText("countryDetails", "");
  
    try {
      var res = await fetch("/countries/" + code);
      if (!res.ok) {
        setText("countryName", "Not found");
        setText("countryDetails", "Server status: " + res.status);
        return;
      }
      var c = await res.json();
      var name = "Unknown";
      if (typeof c.name === "string") name = c.name;
      else if (c.name && c.name.common) name = c.name.common;
      setText("countryName", name);
      var capital = "-";
      if (Array.isArray(c.capital)) capital = c.capital[0] || "-";
      else if (c.capital) capital = c.capital;
      var html =
        "<p><b>Official name:</b> " + (c.officialName || "-") + "</p>" +
        "<p><b>Region:</b> " + (c.region || "-") + "</p>" +
        "<p><b>Subregion:</b> " + (c.subregion || "-") + "</p>" +
        "<p><b>Capital:</b> " + capital + "</p>" +
        "<p><b>Population:</b> " + (c.population || 0) + "</p>" +
        "<p><b>Area:</b> " + (c.area || 0) + " km²</p>";
      setHtml("countryDetails", html);
    } catch (e) {
      console.log(e);
      setText("countryName", "Error");
      setText("countryDetails", "Failed to load data. Check console.");
    }
  }
  
  loadCountry();
