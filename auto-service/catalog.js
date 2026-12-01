const serviceCatalog = [
  { id: "engine", category: "diagnostics", title: "Компьютерная диагностика", price: 1900, duration: 45 },
  { id: "suspension", category: "diagnostics", title: "Диагностика подвески", price: 1600, duration: 45 },
  { id: "oil", category: "maintenance", title: "Замена масла и масляного фильтра", price: 1500, duration: 45 },
  { id: "filters", category: "maintenance", title: "Замена воздушного и салонного фильтров", price: 1100, duration: 30 },
  { id: "full-service", category: "maintenance", title: "Плановое ТО", price: 3900, duration: 90 },
  { id: "brakes-inspection", category: "repair", title: "Проверка тормозной системы", price: 1700, duration: 45 },
  { id: "brake-pads", category: "repair", title: "Замена передних колодок", price: 2800, duration: 75 },
  { id: "alignment", category: "repair", title: "Проверка углов установки колёс", price: 2400, duration: 60 },
];

const serviceCategories = {
  diagnostics: "Диагностика",
  maintenance: "Плановое ТО",
  repair: "Тормоза и подвеска",
};

const servicePrice = new Intl.NumberFormat("ru-RU", {
  style: "currency", currency: "RUB", maximumFractionDigits: 0,
});
