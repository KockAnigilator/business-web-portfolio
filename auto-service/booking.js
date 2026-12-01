const bookingForm = document.querySelector("#booking-form");
const serviceField = document.querySelector("#booking-service");
const dayField = document.querySelector("#booking-date");
const slotsField = document.querySelector("#booking-slots");
const slotStatus = document.querySelector("#slot-status");
const bookingSummary = document.querySelector("#booking-summary");
const bookingStatus = document.querySelector("#booking-status");
const submitBooking = bookingForm.querySelector("button[type=submit]");
const historyList = document.querySelector("#booking-history");
const historyEmpty = document.querySelector("#history-empty");
const storageNote = document.querySelector("#storage-note");
const storageKey = "pitstop-demo-bookings-v1";
const opening = 9 * 60;
const closing = 18 * 60;
const breakStart = 12 * 60 + 30;
const breakEnd = 13 * 60 + 30;
const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  weekday: "long", day: "numeric", month: "long",
});
let persistent = true;
let bookings = [];

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function displayDay(day) {
  return dateFormat.format(new Date(day + "T12:00"));
}

function timeLabel(minute) {
  return String(Math.floor(minute / 60)).padStart(2, "0")
    + ":" + String(minute % 60).padStart(2, "0");
}

function getService(id) {
  return serviceCatalog.find((service) => service.id === id);
}

function storageUnavailable() {
  persistent = false;
  storageNote.hidden = false;
}

function readBookings() {
  if (!persistent) return;
  let stored;
  try {
    stored = localStorage.getItem(storageKey);
  } catch {
    storageUnavailable();
    return;
  }
  try {
    const parsed = JSON.parse(stored);
    const today = dateKey(new Date());
    bookings = Array.isArray(parsed) ? parsed.filter((item) =>
      item && typeof item.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.day)
      && !Number.isNaN(new Date(item.day + "T12:00").getTime()) && item.day >= today
      && Number.isInteger(item.minute) && item.minute >= opening && item.minute < closing
      && getService(item.service)
    ) : [];
  } catch {
    bookings = [];
  }
}

function saveBookings() {
  if (!persistent) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(bookings));
  } catch {
    storageUnavailable();
  }
}

function overlaps(start, end, otherStart, otherEnd) {
  return start < otherEnd && end > otherStart;
}

function availableSlots(day, service) {
  const now = new Date();
  const minimum = day === dateKey(now) ? now.getHours() * 60 + now.getMinutes() + 1 : opening;
  const reserved = bookings.filter((item) => item.day === day);
  const times = [];
  for (let start = opening; start + service.duration <= closing; start += 30) {
    const end = start + service.duration;
    if (start < minimum || overlaps(start, end, breakStart, breakEnd)) continue;
    const busy = reserved.some((item) =>
      overlaps(start, end, item.minute, item.minute + getService(item.service).duration)
    );
    if (!busy) times.push(start);
  }
  return times;
}

function selectedStart() {
  const choice = slotsField.querySelector("input:checked");
  return choice ? Number(choice.value) : null;
}

function slotControl(start) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  const text = document.createElement("span");
  label.className = "slot";
  input.type = "radio";
  input.name = "slot";
  input.value = start;
  input.required = true;
  text.textContent = timeLabel(start);
  label.append(input, text);
  return label;
}

function renderSummary() {
  const service = getService(serviceField.value);
  const start = selectedStart();
  bookingSummary.textContent = "От " + servicePrice.format(service.price) + " · " + service.duration + " мин"
    + (start === null ? "" : " · " + timeLabel(start) + "–" + timeLabel(start + service.duration));
  submitBooking.disabled = start === null;
}

function renderSlots(preserveSelection = false) {
  const previous = preserveSelection ? selectedStart() : null;
  const times = availableSlots(dayField.value, getService(serviceField.value));
  const controls = times.map(slotControl);
  const index = times.indexOf(previous);
  if (index >= 0) controls[index].querySelector("input").checked = true;
  slotsField.replaceChildren(...controls);
  slotStatus.textContent = times.length ? "" : "Свободного времени нет. Выберите другой день.";
  renderSummary();
}

function historyEntry(item) {
  const service = getService(item.service);
  const article = document.createElement("article");
  const title = document.createElement("h3");
  const time = document.createElement("p");
  const cancel = document.createElement("button");
  article.className = "booking-item";
  title.textContent = service.title;
  time.textContent = displayDay(item.day) + ", " + timeLabel(item.minute) + "–"
    + timeLabel(item.minute + service.duration);
  cancel.type = "button";
  cancel.textContent = "Отменить";
  cancel.setAttribute("aria-label", "Отменить запись на " + time.textContent);
  cancel.addEventListener("click", () => {
    readBookings();
    bookings = bookings.filter((entry) => entry.day !== item.day || entry.minute !== item.minute);
    saveBookings();
    renderHistory();
    renderSlots(true);
    bookingStatus.textContent = "Демо-запись отменена.";
    dayField.focus();
  });
  article.append(title, time, cancel);
  return article;
}

function renderHistory() {
  const ordered = [...bookings].sort((a, b) => a.day.localeCompare(b.day) || a.minute - b.minute);
  historyList.replaceChildren(...ordered.map(historyEntry));
  historyEmpty.hidden = ordered.length > 0;
}

serviceField.replaceChildren(...serviceCatalog.map((service) => new Option(service.title, service.id)));
const requestedService = new URLSearchParams(location.search).get("service");
if (getService(requestedService)) serviceField.value = requestedService;

const today = new Date();
for (let offset = 0; offset < 14; offset += 1) {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
  if (date.getDay() === 0) continue;
  const day = dateKey(date);
  dayField.add(new Option(displayDay(day), day));
}

readBookings();
renderHistory();
const firstAvailableDay = Array.from(dayField.options).find((option) =>
  availableSlots(option.value, getService(serviceField.value)).length
);
if (firstAvailableDay) dayField.value = firstAvailableDay.value;
renderSlots();

[serviceField, dayField].forEach((field) => field.addEventListener("change", () => {
  bookingStatus.textContent = "";
  renderSlots();
}));

slotsField.addEventListener("change", () => {
  bookingStatus.textContent = "";
  renderSummary();
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const day = dayField.value;
  const service = getService(serviceField.value);
  const start = selectedStart();
  if (start === null) return;
  readBookings();
  if (!availableSlots(day, service).includes(start)) {
    renderHistory();
    renderSlots();
    bookingStatus.textContent = "Это время больше недоступно. Выберите другое.";
    return;
  }
  bookings.push({ day, minute: start, service: service.id });
  saveBookings();
  renderHistory();
  renderSlots();
  bookingStatus.textContent = "Демо-запись сохранена: " + displayDay(day) + ", " + timeLabel(start) + ".";
  bookingStatus.focus();
});

window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  readBookings();
  renderHistory();
  renderSlots(true);
});
