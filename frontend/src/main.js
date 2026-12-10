import "./style.css";
import { createAsset, deleteAsset, updateAsset } from "./api.js";

document.querySelector("#app").innerHTML = `
<div class="webSiteN">
<h1>AssetHub</h1> 
</div>
<div class="asset-toolbar">
  <button type="button" id="toggle-search">Suchen</button>
  <button type="button" id="toggle-form">Gerät hinzufügen</button>
</div>
<div id="asset-search" hidden>
  <label for="search-name">Nach Name suchen</label>
  <input id="search-name" type="search">
  <select id="asset-search" name="search">
    <option value="">Alle Gerätetypen</option>
    <option value="Laptop">Laptop</option>
    <option value="Smartphone">Smartphone</option>
    <option value="Tablet">Tablet</option>
    <option value="Monitor">Monitor</option>
    <option value="Sonstiges">Sonstiges</option>
  </select>
</div>
<p id="asset-message" role="status"></p>
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Beschreibung</th>
      <th>Gerätetyp</th>
      <th>Verfügbarkeit</th>
      <th>Aktionen</th>
    </tr>
  </thead>
  <tbody id="asset-rows"></tbody>
</table>
<div class="formA">
<form id="asset-form" hidden>
  <button type="submit">Speichern</button>
  <h2>Neues Gerät</h2>
  <label for="asset-name">Name</label>
  <input id="asset-name" name="name" required maxlength="200">
  <label for="asset-description">Description</label>
  <input id="asset-description" name="description" required maxlength="200">
  <label for="asset-type">Gerätetyp</label>
    <select id="asset-type" name="type">
      <option value="laptop">Laptop</option>
      <option value="monitor">Monitor</option>
      <option value="other">Sonstiges</option>
    </select>
  <label for="asset-status">Status</label>
    <select id="asset-status" name="status">
      <option value="available">Verfügbar</option>
      <option value="loaned">Ausgeliehen</option>
    </select>
</form>
</div>`;

const formButton = document.querySelector("#toggle-form");
const assetForm = document.querySelector("#asset-form");
let editingID = null;

formButton.addEventListener("click", () => {
  if (editingID !== null) {
    editingID = null;
    assetForm.reset();
    assetForm.hidden = false;
    return;
  }

  assetForm.hidden = !assetForm.hidden;
});

assetForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(assetForm);
  const payload = Object.fromEntries(formData);

  if (editingID == null) {
    await createAsset(payload);
  } else {
    await updateAsset(editingID, payload);
  }

  editingID = null;
  assetForm.reset();
  assetForm.hidden = true;
  await loadAssets();

  console.log(payload);
});

const suchButton = document.querySelector("#toggle-search");
const suchFeld = document.querySelector("#asset-search");

suchButton.addEventListener("click", () => {
  suchFeld.hidden = !suchFeld.hidden;
});

async function loadAssets() {
  const message = document.querySelector("#asset-message");
  message.textContent = "Geräte werden geladen …";
  const response = await fetch("/api/assets");

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const tableBody = document.querySelector("#asset-rows");
  tableBody.replaceChildren();

  const assets = await response.json();
  if (assets.length === 0) {
    message.textContent = "Keine Geräte vorhanden.";
    return;
  }
  message.textContent = "";

  for (const asset of assets) {
    const row = tableBody.insertRow();
    row.insertCell().textContent = asset.name;
    row.insertCell().textContent = asset.description;
    row.insertCell().textContent = asset.type;
    row.insertCell().textContent = statusLabels[asset.status];

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Loeschen";
    row.insertCell().appendChild(deleteButton);

    deleteButton.addEventListener("click", async () => {
      if (!confirm("Geraet wirklich loeschen?")) {
        return;
      }

      try {
        await deleteAsset(asset.id);
        await loadAssets();
      } catch (error) {
        console.error(error);
        message.textContent = "Geraet kann nicht geloescht werden";
      }
    });

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    deleteButton.parentElement.appendChild(editButton);

    editButton.addEventListener("click", async () => {
      editingID = asset.id;
      assetForm.hidden = false;

      assetForm.elements.name.value = asset.name;
      assetForm.elements.description.value = asset.description;
      assetForm.elements.type.value = asset.type;
      assetForm.elements.status.value = asset.status;
    });
  }
  console.log(assets);
}
const statusLabels = {
  available: "Verfuegbar",
  loaned: "Ausgeliehen",
};
loadAssets().catch((error) => {
  document.querySelector("#asset-message").textContent =
    "Geräte konnten nicht geladen werden.";
  console.error(error);
});
