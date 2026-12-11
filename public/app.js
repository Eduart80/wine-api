// Wine page: lists wines from the API, adds and deletes them.
// Text is set with textContent, never as HTML, so data from the database can't inject code.
const API = "/inventory";
const winesEl = document.querySelector("#wines");
const countEl = document.querySelector("#count");
const cardTpl = document.querySelector("#card");
const form = document.querySelector("#add-form");
const formMsg = document.querySelector("#form-msg");

const DETAILS = [
  ["Grape", "greap"],
  ["Origin", "origine"],
  ["Address", "address"],
  ["Info", "information"],
  ["Health", "healthWarning"],
];

function isLink(url) {
  return typeof url === "string" && /^https?:\/\//i.test(url);
}

function renderCard(wine) {
  const card = cardTpl.content.firstElementChild.cloneNode(true);
  const img = card.querySelector("img");
  if (isLink(wine.image)) {
    img.src = wine.image;
    img.alt = wine.name;
    img.onerror = () => { img.hidden = true; };
  } else {
    img.hidden = true;
  }
  card.querySelector(".name").textContent = wine.name;
  const meta = [wine.date, wine.color && `${wine.color} wine`, wine.alcohol != null && `${wine.alcohol}%`, wine.volume != null && `${wine.volume} oz`];
  card.querySelector(".meta").textContent = meta.filter(Boolean).join(" · ");
  card.querySelector(".price").textContent = wine.price != null ? `$${Number(wine.price).toFixed(2)}` : "";
  const dl = card.querySelector("dl");
  for (const [label, key] of DETAILS) {
    if (!wine[key]) continue;
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = wine[key];
    dl.append(dt, dd);
  }
  card.querySelector(".delete").addEventListener("click", () => deleteWine(wine));
  return card;
}

async function loadWines() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    const wines = await res.json();
    winesEl.replaceChildren(...wines.map(renderCard));
    countEl.textContent = `${wines.length} wine${wines.length === 1 ? "" : "s"}`;
    if (wines.length === 0) {
      const p = document.createElement("p");
      p.className = "empty";
      p.textContent = "No wines yet. Add one below.";
      winesEl.append(p);
    }
  } catch (err) {
    countEl.textContent = `Could not load wines: ${err.message}`;
  }
}

async function deleteWine(wine) {
  if (!confirm(`Delete ${wine.name}?`)) return;
  const res = await fetch(`${API}/${wine._id}`, { method: "DELETE" });
  if (!res.ok && res.status !== 404) {
    alert("Delete failed");
    return;
  }
  loadWines();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = {};
  for (const [key, value] of new FormData(form)) {
    if (value.trim() === "") continue;
    data[key] = ["date", "alcohol", "volume", "price"].includes(key) ? Number(value) : value.trim();
  }
  formMsg.className = "";
  formMsg.textContent = "Saving…";
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    formMsg.className = "error";
    formMsg.textContent = body.message || "Could not save";
    return;
  }
  formMsg.textContent = `Added ${body.name}`;
  form.reset();
  loadWines();
});

document.querySelector('input[name="date"]').max = new Date().getFullYear();
loadWines();
