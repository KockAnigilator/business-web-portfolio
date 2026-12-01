const occasion = document.querySelector("#occasion");
const budget = document.querySelector("#budget");
const bouquets = [...document.querySelectorAll(".bouquets article")];
const order = document.querySelector("#order");
const form = document.querySelector("#order-form");
const size = document.querySelector("#size");
const card = document.querySelector("#card");
const result = document.querySelector("#order-result");
const total = document.querySelector("#total");
const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency", currency: "RUB", maximumFractionDigits: 0,
});
let bouquet = null;

function filterBouquets() {
  let count = 0;
  for (const item of bouquets) {
    const matchesOccasion = !occasion.value || item.dataset.occasions.split(" ").includes(occasion.value);
    const matchesBudget = !budget.value || Number(item.dataset.price) <= Number(budget.value);
    item.hidden = !(matchesOccasion && matchesBudget);
    if (!item.hidden) count++;
  }
  document.querySelector("#count").textContent = "Найдено букетов: " + count;
  document.querySelector("#empty").hidden = count !== 0;
}

function updateTotal() {
  const price = bouquet.price + Number(size.value) + (card.checked ? 150 : 0);
  total.textContent = currency.format(price);
  result.textContent = "";
}

occasion.addEventListener("change", filterBouquets);
budget.addEventListener("change", filterBouquets);
for (const item of bouquets) {
  item.querySelector("[data-choose]").addEventListener("click", () => {
    bouquet = {name: item.querySelector("h3").textContent, price: Number(item.dataset.price)};
    order.hidden = false;
    form.reset();
    document.querySelector("#picked").textContent = bouquet.name;
    updateTotal();
    size.focus();
  });
}
form.addEventListener("change", updateTotal);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bouquet) return;
  result.textContent = "Демо-заказ: «" + bouquet.name + "» · " + total.textContent + ".";
});
