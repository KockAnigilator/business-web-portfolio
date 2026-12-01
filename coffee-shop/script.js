const buttons = [...document.querySelectorAll("[data-category]")];
const menuItems = [...document.querySelectorAll(".menu article")];
const noCaffeine = document.querySelector("#no-caffeine");
const count = document.querySelector("#matches");
const empty = document.querySelector("#empty");
let category = "";

function filterMenu() {
  let matches = 0;
  for (const item of menuItems) {
    const matchesCategory = !category || item.dataset.type === category;
    const matchesCaffeine = !noCaffeine.checked || item.dataset.caffeine === "no";
    item.hidden = !(matchesCategory && matchesCaffeine);
    if (!item.hidden) matches++;
  }
  count.textContent = "Найдено позиций: " + matches;
  empty.hidden = matches > 0;
}

for (const button of buttons) {
  button.addEventListener("click", () => {
    category = button.dataset.category;
    for (const option of buttons) option.setAttribute("aria-pressed", String(option === button));
    filterMenu();
  });
}
noCaffeine.addEventListener("change", filterMenu);
