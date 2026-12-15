"use strict";

const params = new URLSearchParams(window.location.search);

const upload = document.querySelector("#listing-image");
if (upload) {
  const preview = document.querySelector("[data-preview]");
  const original = preview.getAttribute("src");
  let objectUrl;
  upload.addEventListener("change", () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    const file = upload.files[0];
    objectUrl = file ? URL.createObjectURL(file) : null;
    const source = objectUrl || original;
    preview.parentElement.hidden = !source;
    if (source) preview.src = source;
    else preview.removeAttribute("src");
  });
  preview.addEventListener("error", () => {
    preview.parentElement.hidden = true;
  });
}

function dateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return [date.getFullYear(), month, day].join("-");
}

function readTrip() {
  const trip = new URLSearchParams();
  const checkIn = params.get("checkIn");
  const checkOut = params.get("checkOut");
  const guests = params.get("guests");
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const overnight = (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
  if (datePattern.test(checkIn) && datePattern.test(checkOut) && overnight > 0) {
    trip.set("checkIn", checkIn);
    trip.set("checkOut", checkOut);
  }
  if (/^[1-8]$/.test(guests)) trip.set("guests", guests);
  return { trip, nights: trip.has("checkIn") ? overnight : 0 };
}
const { trip, nights } = readTrip();

for (const button of document.querySelectorAll("[data-dismiss-alert]")) {
  button.addEventListener("click", () => {
    const region = button.closest(".site-alerts");
    button.closest(".alert").remove();
    const nextAlert = region.querySelector("[data-dismiss-alert]");
    if (nextAlert) nextAlert.focus();
    else {
      region.remove();
      document.querySelector("#main-content").focus({ preventScroll: true });
    }
  });
}

function resultsQuery() {
  const query = new URLSearchParams(trip);
  for (const name of ["q", "category", "saved"]) {
    if (params.get(name)) query.set(name, params.get(name));
  }
  return query.toString();
}

for (const link of document.querySelectorAll("[data-trip-link], [data-return-link], [data-saved-link]")) {
  const url = new URL(link.href);
  if (link.hasAttribute("data-return-link")) {
    url.search = resultsQuery();
  } else {
    for (const [key, value] of trip) url.searchParams.set(key, value);
  }
  link.href = url.href;
}

const booking = document.querySelector("[data-booking]");
if (booking) {
  booking.elements.q.value = params.get("q") || "";
  const { checkIn, checkOut, guests } = booking.elements;
  checkIn.min = dateString(new Date());
  checkIn.value = trip.get("checkIn") || "";
  checkOut.value = trip.get("checkOut") || "";
  guests.value = trip.get("guests") || "2";

  const updateDates = () => {
    const earliest = new Date();
    if (checkIn.value) {
      const [year, month, day] = checkIn.value.split("-").map(Number);
      earliest.setFullYear(year, month - 1, day + 1);
    }
    checkOut.min = dateString(earliest);
    checkIn.required = Boolean(checkOut.value);
    checkOut.required = Boolean(checkIn.value);
  };

  booking.addEventListener("input", updateDates);
  booking.addEventListener("change", updateDates);
  updateDates();
}

const tripEstimate = document.querySelector("[data-trip-estimate]");
if (tripEstimate && trip.size) {
  const rate = Number(tripEstimate.dataset.tripEstimate);
  const guests = trip.get("guests");
  const stay = nights ? String(nights) + " " + (nights === 1 ? "night" : "nights") : "";
  const guestCount = guests ? guests + " " + (guests === "1" ? "guest" : "guests") : "";
  if (nights && Number.isFinite(rate)) {
    const total = Math.round(rate * 1.18 * nights).toLocaleString("en-IN");
    tripEstimate.textContent = [stay, guestCount].filter(Boolean).join(" · ") + " · ₹" + total + " estimated incl. GST";
  } else {
    tripEstimate.textContent = [stay, guestCount].filter(Boolean).join(" · ");
  }
  tripEstimate.hidden = false;
}

const menu = document.querySelector(".mobile-menu");
if (menu) {
  menu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
  document.addEventListener("click", (event) => {
    if (menu.open && (!menu.contains(event.target) || event.target.closest("a"))) {
      menu.open = false;
    }
  });
}
const savedOnly = params.get("saved") === "1";
const saveButtons = document.querySelectorAll("[data-save]");
const saveStatus = document.querySelector("[data-save-status]");
const storageKey = "ethicbnb_wishlist";
let statusTimeout;

function readSaved() {
  try {
    const values = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return new Set(Array.isArray(values) ? values : []);
  } catch {
    return new Set();
  }
}

function refreshSaved() {
  const saved = readSaved();
  for (const button of saveButtons) {
    button.hidden = false;
    button.setAttribute("aria-pressed", String(saved.has(button.dataset.save)));
  }
  document.dispatchEvent(new Event("savedchange"));
}

function notifySaved(message) {
  clearTimeout(statusTimeout);
  saveStatus.textContent = message;
  statusTimeout = setTimeout(() => { saveStatus.textContent = ""; }, 2500);
}

for (const link of document.querySelectorAll("[data-saved-link]")) link.hidden = false;
for (const button of saveButtons) {
  button.addEventListener("click", () => {
    const saved = readSaved();
    const id = button.dataset.save;
    const removing = saved.delete(id);
    if (!removing) saved.add(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...saved]));
    } catch {
      notifySaved("Browser storage is unavailable. This change couldn’t be saved.");
      return;
    }
    refreshSaved();
    notifySaved(removing ? "Removed from saved stays" : "Saved on this device");
    if (button.closest("[data-stay]")?.hidden) {
      const target = document.querySelector("[data-stay]:not([hidden]) [data-save]") || document.querySelector("[data-category-filter]");
      target.focus();
    }
  });
}
window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) refreshSaved();
});
window.addEventListener("pageshow", refreshSaved);
refreshSaved();

const stays = document.querySelector("[data-stays]");
if (stays) {
  const categoryPatterns = {
    rooms: /\b(room|suite|apartment|loft|studio|hotel)s?\b/i,
    cities: /\b(city|cities|urban|downtown|penthouse)\b/i,
    mountains: /\b(mountain|alpine|cabin|ski)s?\b/i,
    castles: /\b(castle|palace|chateau|château)s?\b/i,
    pools: /\b(pool|pools)\b/i,
    camping: /\b(camp|camping|glamping|tent|tents|yurt|yurts)\b/i,
    farms: /\b(farm|farms|farmhouse|farmhouses|ranch|ranches|vineyard|vineyards)\b/i,
    arctic: /\b(arctic|polar|igloo|igloos|tundra)\b/i,
  };
  const cards = Array.from(stays.querySelectorAll("[data-stay]"));
  const buttons = Array.from(stays.querySelectorAll("[data-category-filter]"));
  const resultInfo = stays.querySelector("[data-results-info]");
  const status = stays.querySelector("[data-results-status]");
  const clear = stays.querySelector("[data-clear-filters]");
  const empty = stays.querySelector("[data-empty-stays]");
  const countLabel = stays.querySelector("[data-collection-count]");
  const emptyText = empty.textContent;
  if (savedOnly) {
    stays.querySelector("#stays-title").textContent = "Saved stays";
    if (countLabel) countLabel.textContent = "On this device";
  }
  const taxSwitch = stays.querySelector("#switchCheckDefault");
  const taxLabels = stays.querySelectorAll(".tax-info");

  function filterStays() {
    const query = (params.get("q") || "").trim().slice(0, 100);
    const category = params.get("category") || "all";
    const expression = Object.hasOwn(categoryPatterns, category) ? categoryPatterns[category] : null;
    const filtersActive = Boolean(query || expression);
    const search = resultsQuery();
    let count = 0;

    for (const card of cards) {
      const link = card.querySelector("[data-stay-link]");
      link.search = search;
      const matchesSaved = !savedOnly || card.querySelector("[data-save]").getAttribute("aria-pressed") === "true";
      card.hidden = !matchesSaved || (expression !== null && !expression.test(card.dataset.category));
      if (!card.hidden) count++;
    }

    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.categoryFilter === (expression ? category : "all")));
    }

    stays.classList.toggle("is-browsing", !savedOnly && !filtersActive);
    if (countLabel) countLabel.hidden = filtersActive;
    resultInfo.hidden = !filtersActive;
    const subject = query ? ' for “' + query + '”' : "";
    status.textContent = count + (count === 1 ? " stay" : " stays") + subject;
    empty.hidden = count > 0;
    empty.textContent = savedOnly && !filtersActive ? "Use the heart on a stay to save it on this device." : emptyText;
    stays.querySelector("[data-browse-all]").hidden = !savedOnly || filtersActive || count > 0;
  }

  function updateQuery() {
    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history.replaceState(window.history.state, "", url);
    filterStays();
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (button.dataset.categoryFilter === "all") params.delete("category");
      else params.set("category", button.dataset.categoryFilter);
      updateQuery();
    });
  }
  clear.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (params.get("q")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("q");
      url.searchParams.delete("category");
      url.hash = "stays";
      window.location.assign(url);
      return;
    }
    params.delete("q");
    params.delete("category");
    if (booking) booking.elements.q.value = "";
    updateQuery();
    buttons[0].focus({ preventScroll: true });
  });
  function toggleTaxes() {
    for (const tax of taxLabels) tax.hidden = !taxSwitch.checked;
  }
  taxSwitch.addEventListener("change", toggleTaxes);
  toggleTaxes();

  if (savedOnly) document.addEventListener("savedchange", filterStays);
  filterStays();
}

for (const img of document.querySelectorAll("[data-safe-image]")) {
  const showPlaceholder = () => {
    const placeholder = document.createElement("span");
    placeholder.className = "image-placeholder";
    placeholder.textContent = "Photo unavailable";
    img.replaceWith(placeholder);
  };
  if (img.complete && img.naturalWidth === 0) showPlaceholder();
  else img.addEventListener("error", showPlaceholder, { once: true });
}
