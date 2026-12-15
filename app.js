"use strict";
const $ = (s) => document.querySelector(s);
const root = $("#workspace");
const key = "aj.v1.drive-atlas";
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let toast;
function notify(text) {
  $("#notice").textContent = text;
  clearTimeout(toast);
  toast = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
function load(defaults) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? defaults;
  } catch {
    return defaults;
  }
}
function save(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    notify("Browser storage is full or disabled. Changes are temporary.");
  }
}
const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const tabs = (items, active) =>
  items
    .map(
      (v, i) =>
        `<button type="button" data-tab="${i}" aria-pressed="${active === i}">${escapeHTML(v)}</button>`,
    )
    .join("");
function artwork(content, background = "var(--tint)") {
  return `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="360" height="240" fill="${background}"/>${content}</svg>`;
}

const fleet = [
  ["Mica", "City", 23500, 4, 235],
  ["Ridge", "SUV", 36500, 5, 312],
  ["Arrow", "City", 27500, 5, 271],
  ["Granite", "SUV", 44900, 7, 330],
  ["Port", "Van", 38900, 8, 245],
  ["Meridian", "Van", 47000, 7, 295],
];
let chosen = load([]);
root.innerHTML = `<div class="tools"><select id="body" aria-label="Body style"><option>All</option><option>City</option><option>SUV</option><option>Van</option></select><label>Maximum price<input id="cap" type="range" min="20000" max="50000" step="500" value="50000"></label><b id="budget"></b></div><div id="compare" class="panel"></div><div class="grid" id="cars"></div>`;
function render() {
  $("#budget").textContent = usd(+$("#cap").value);
  $("#cars").innerHTML =
    fleet
      .map(([name, type, price, seats, range], i) => {
        const color = [
          "#f28055",
          "#87ad85",
          "#cc788f",
          "#b9ac85",
          "#769cd7",
          "#9e90d6",
        ][i];
        if (
          price > +$("#cap").value ||
          ($("#body").value !== "All" && $("#body").value !== type)
        )
          return "";
        return `<article>${artwork(`<g stroke="#18243a" stroke-width="3" fill="${color}"><path d="M38 159l14-44 45-8 34-49h92l51 49 42 9 11 43v15H38z"/><path d="M113 107l27-38h76l40 38z" fill="#f8f8ef"/><path d="M174 67v42M86 128h169"/><circle cx="95" cy="170" r="27" fill="#282936"/><circle cx="270" cy="170" r="27" fill="#282936"/><circle cx="95" cy="170" r="11" fill="white"/><circle cx="270" cy="170" r="11" fill="white"/></g>`)}<small>${type} · ${seats} seats</small><h3>${name}</h3><p>${usd(price)} · ${range} miles</p><button data-i="${i}" aria-pressed="${chosen.includes(i)}">${chosen.includes(i) ? "Remove" : "Compare"}</button></article>`;
      })
      .join("") || "No matches. Try a higher price.";
  $("#compare").innerHTML =
    `<div class="row"><b>Compare up to three</b><button id="reset">Clear</button></div><div class="grid">${chosen
      .map((i) => {
        const [n, t, p, s, r] = fleet[i];
        return `<p><b>${n}</b> · ${usd(p)}<br>${s} seats / ${r} miles</p>`;
      })
      .join("")}</div>`;
}
root.oninput = render;
root.onclick = (e) => {
  const i = +e.target.dataset.i;
  if (e.target.id === "reset") chosen = [];
  else if (Number.isInteger(i)) {
    if (chosen.includes(i)) chosen = chosen.filter((n) => n !== i);
    else if (chosen.length < 3) chosen.push(i);
    else return notify("Remove a vehicle to compare another.");
  } else return;
  save(chosen);
  render();
};
render();
