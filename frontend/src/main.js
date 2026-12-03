import "./style.css";

document.querySelector("#app").innerHTML = `
<h1>AssetHub</h1> 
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
  const response = await fetch("/api/assets");

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const assets = await response.json();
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
loadAssets().catch(console.error);
