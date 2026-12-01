const search = document.querySelector("#price-search");
const category = document.querySelector("#price-category");
const results = document.querySelector("#price-list");
const priceCount = document.querySelector("#price-count");
const priceEmpty = document.querySelector("#price-empty");
const requestedCategory = new URLSearchParams(location.search).get("category");

if (Object.hasOwn(serviceCategories, requestedCategory)) category.value = requestedCategory;

function normalizeQuery(text) {
  return text.toLocaleLowerCase("ru-RU").replaceAll("ё", "е").trim();
}

function priceRow(service) {
  const row = document.createElement("article");
  row.className = "price-row";
  const info = document.createElement("div");
  const name = document.createElement("h2");
  const details = document.createElement("p");
  const price = document.createElement("strong");
  const link = document.createElement("a");

  name.textContent = service.title;
  details.textContent = serviceCategories[service.category] + " · " + service.duration + " мин";
  info.append(name, details);
  price.textContent = "от " + servicePrice.format(service.price);
  link.href = "booking.html?service=" + encodeURIComponent(service.id);
  link.className = "btn ghost";
  link.textContent = "Записаться ↗";
  link.setAttribute("aria-label", "Записаться: " + service.title);
  row.append(info, price, link);
  return row;
}

function filterPrices() {
  const words = normalizeQuery(search.value).split(/\s+/).filter(Boolean);
  const matches = serviceCatalog.filter((service) =>
    (!category.value || service.category === category.value)
    && words.every((word) => normalizeQuery(service.title).includes(word))
  );
  results.replaceChildren(...matches.map(priceRow));
  priceCount.textContent = "Найдено услуг: " + matches.length;
  priceEmpty.hidden = matches.length !== 0;
}

search.addEventListener("input", filterPrices);
category.addEventListener("change", filterPrices);
filterPrices();
