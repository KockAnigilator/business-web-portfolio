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

const form = document.querySelector("form");
const serviceSelect = form.querySelector("select");
const confirmation = form.querySelector("output");

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    serviceSelect.value = link.dataset.service;
    confirmation.textContent = "";
  });
});

form.addEventListener("input", () => {
  confirmation.textContent = "";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const service = serviceSelect.selectedOptions[0].textContent;
  confirmation.textContent = "Заявка на «" + service + "» проверена. В демонстрационной версии данные не отправляются.";
  form.reset();
});

const floorsFilter = document.querySelector("#floors-filter");
const areaFilter = document.querySelector("#area-filter");
const cards = Array.from(document.querySelectorAll(".project-card"));
const count = document.querySelector("#project-count");
const empty = document.querySelector("#project-empty");
const compareState = document.querySelector("#compare-state");
const compareButton = document.querySelector("#show-compare");
const comparePanel = document.querySelector("#compare-panel");
const clearSelection = document.querySelector("#clear-selection");

function filterProjects() {
  let visible = 0;
  cards.forEach((card) => {
    const matchesFloors = !floorsFilter.value || card.dataset.floors === floorsFilter.value;
    const matchesArea = !areaFilter.value || Number(card.dataset.area) <= Number(areaFilter.value);
    card.hidden = !matchesFloors || !matchesArea;
    if (!card.hidden) visible += 1;
  });
  count.textContent = ["0 проектов", "1 проект", "2 проекта", "3 проекта"][visible];
  empty.hidden = visible > 0;
}

function selectedProjects() {
  return cards.filter((card) => card.querySelector("input").checked);
}

function hideComparison() {
  comparePanel.hidden = true;
  compareButton.setAttribute("aria-expanded", "false");
  compareButton.textContent = "Сравнить проекты";
}

function updateSelection() {
  const selected = selectedProjects();
  const full = selected.length === 2;
  cards.forEach((card) => {
    const checkbox = card.querySelector("input");
    checkbox.disabled = full && !checkbox.checked;
  });
  compareButton.disabled = !full;
  clearSelection.hidden = selected.length === 0;
  const titles = selected.map((card) => card.querySelector("h3").textContent);
  compareState.textContent = selected.length
    ? "Выбрано " + selected.length + " из 2 · " + titles.join(" и ")
    : "Выберите два проекта для сравнения.";
  hideComparison();
}

function addRow(group, values, header) {
  const row = document.createElement("tr");
  values.forEach((value, index) => {
    const cell = document.createElement(header || index === 0 ? "th" : "td");
    if (header || index === 0) cell.scope = header ? "col" : "row";
    cell.textContent = value;
    row.append(cell);
  });
  group.append(row);
}

compareButton.addEventListener("click", () => {
  if (!comparePanel.hidden) {
    hideComparison();
    return;
  }
  const selected = selectedProjects();
  if (selected.length !== 2) return;
  const head = comparePanel.querySelector("thead");
  const body = comparePanel.querySelector("tbody");
  head.replaceChildren();
  body.replaceChildren();
  addRow(head, ["Параметр", ...selected.map((card) => card.querySelector("h3").textContent)], true);
  addRow(body, ["Площадь", ...selected.map((card) => card.dataset.area + " м²")]);
  addRow(body, ["Этажи", ...selected.map((card) => card.dataset.floors)]);
  addRow(body, ["Спальни", ...selected.map((card) => card.dataset.bedrooms)]);
  addRow(body, ["Участок", ...selected.map((card) => card.dataset.plot)]);
  comparePanel.hidden = false;
  compareButton.setAttribute("aria-expanded", "true");
  compareButton.textContent = "Скрыть сравнение";
  comparePanel.querySelector("h3").focus();
});

floorsFilter.addEventListener("change", filterProjects);
areaFilter.addEventListener("change", filterProjects);
document.querySelector("#reset-filters").addEventListener("click", () => {
  floorsFilter.value = "";
  areaFilter.value = "";
  filterProjects();
});
clearSelection.addEventListener("click", () => {
  selectedProjects().forEach((card) => { card.querySelector("input").checked = false; });
  updateSelection();
  floorsFilter.focus();
});
cards.forEach((card) => card.querySelector("input").addEventListener("change", updateSelection));
filterProjects();
updateSelection();
