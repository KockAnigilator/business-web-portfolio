const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");

function closeMenu() {
  navigation.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", () => {
  const open = navigation.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(open));
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    closeMenu();
    menuButton.focus();
  }
});

const estimate = document.querySelector("#estimate-form");
const vehicle = estimate.querySelector("#vehicle");
const options = Array.from(estimate.querySelectorAll("input[type=checkbox]"));
const estimateTotal = document.querySelector("#estimate-total");
const estimateLines = document.querySelector("#estimate-lines");
const download = document.querySelector("#estimate-download");
const rubles = new Intl.NumberFormat("ru-RU", {
  style: "currency", currency: "RUB", maximumFractionDigits: 0,
});

function calculate() {
  return options.filter((option) => option.checked).map((option) => ({
    service: option.value,
    price: Math.round(Number(option.dataset.price) * Number(vehicle.value) / 100) * 100,
  }));
}

function total(lines) {
  return rubles.format(lines.reduce((sum, line) => sum + line.price, 0));
}

function updateEstimate() {
  const lines = calculate();
  estimateTotal.textContent = lines.length ? total(lines) : "Выберите услуги";
  estimateLines.replaceChildren(...lines.map(({ service, price }) => {
    const item = document.createElement("li");
    item.textContent = service + " · " + rubles.format(price);
    return item;
  }));
  download.disabled = lines.length === 0;
}

estimate.addEventListener("input", updateEstimate);

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    options.forEach((option) => { option.checked = option.value === link.dataset.service; });
    updateEstimate();
  });
});

download.addEventListener("click", () => {
  const lines = calculate();
  const contents = [
    "ФАЗА · демонстрационный расчёт детейлинга",
    vehicle.selectedOptions[0].textContent,
    ...lines.map(({ service, price }) => service + " · " + rubles.format(price)),
    "Ориентир: " + total(lines),
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", contents], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "faza-raschet.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

updateEstimate();
