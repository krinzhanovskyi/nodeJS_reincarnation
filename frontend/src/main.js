import "./style.css";

document.querySelector("#app").innerHTML = `
<div class="webSiteN">
<h1>AssetHub</h1> 
</div>
<div class="asset-toolbar">
  <button type="button" id="toggle-search">Suchen</button>
  <button type="button" id="toggle-form">Gerät hinzufügen</button>
</div>
<p id="asset-message" role="status"></p>
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Beschreibung</th>
      <th>Gerätetyp</th>
      <th>Verfügbarkeit</th>
    </tr>
  </thead>
  <tbody id="asset-rows"></tbody>
</table>`;

async function loadAssets() {
  const message = document.querySelector("#asset-message");
  message.textContent = "Geräte werden geladen …";
  const response = await fetch("/api/assets");

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const assets = await response.json();
  if (assets.length === 0) {
    message.textContent = "Keine Geräte vorhanden.";
    return;
  }
  message.textContent = "";
  const tableBody = document.querySelector("#asset-rows");

  for (const asset of assets) {
    const row = tableBody.insertRow();
    row.insertCell().textContent = asset.name;
    row.insertCell().textContent = asset.description;
    row.insertCell().textContent = asset.type;
    row.insertCell().textContent = statusLabels[asset.status];
  }
  console.log(assets);
}
const statusLabels = {
  available: "Verfügbar",
  loaned: "Ausgeliehen",
};
loadAssets().catch((error) => {
  document.querySelector("#asset-message").textContent =
    "Geräte konnten nicht geladen werden.";
  console.error(error);
});
