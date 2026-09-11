const app = document.getElementById("app");
const gadgetList = document.querySelector(".gadgets");
const form = document.getElementById("gadget-form");
const nameInput = document.getElementById("gadget-name");
const categoryInput = document.getElementById("gadget-category");
const specsInput = document.getElementById("gadget-specs");
const countLabel = document.getElementById("gadget-count");
const emptyState = document.getElementById("empty-state");
const removeLastButton = document.getElementById("remove-last");
const visibilityButton = document.getElementById("visibility-toggle");
const themeButton = document.getElementById("theme-toggle");
const themeLabel = document.getElementById("theme-label");
const formMessage = document.getElementById("form-message");
const toolbarButtons = document.querySelectorAll(".toolbar button");

const gadgetsKey = "lab5-v12-gadgets";
const themeKey = "lab5-v12-theme";
const visibilityKey = "lab5-v12-visible";

const initialGadgets = [
  {
    id: "phone",
    name: "Pixel 9",
    category: "Смартфон",
    specs: ["Экран OLED 6,3 дюйма", "Память 256 ГБ", "Защита IP68"]
  },
  {
    id: "watch",
    name: "Galaxy Watch 7",
    category: "Умные часы",
    specs: ["Корпус 44 мм", "GPS и NFC", "Автономность до 40 часов"]
  },
  {
    id: "headphones",
    name: "Soundcore Space One",
    category: "Наушники",
    specs: ["Активное шумоподавление", "Bluetooth 5.3", "До 55 часов работы"]
  }
];

if (
  !app ||
  !gadgetList ||
  !form ||
  !nameInput ||
  !categoryInput ||
  !specsInput ||
  !countLabel ||
  !emptyState ||
  !removeLastButton ||
  !visibilityButton ||
  !themeButton ||
  !themeLabel ||
  !formMessage ||
  toolbarButtons.length < 2
) {
  throw new Error("Не удалось найти элементы страницы");
}

function readGadgets() {
  try {
    const saved = JSON.parse(localStorage.getItem(gadgetsKey));
    if (!Array.isArray(saved)) {
      return initialGadgets;
    }
    return saved.filter((item) => (
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.category === "string" &&
      Array.isArray(item.specs)
    ));
  } catch {
    return initialGadgets;
  }
}

let gadgets = readGadgets();
let isListVisible = localStorage.getItem(visibilityKey) !== "false";

function saveGadgets() {
  localStorage.setItem(gadgetsKey, JSON.stringify(gadgets));
}

function getCountText(count) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${count} устройств`;
  }
  if (lastDigit === 1) {
    return `${count} устройство`;
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${count} устройства`;
  }
  return `${count} устройств`;
}

function createCard(gadget) {
  const card = document.createElement("article");
  const category = document.createElement("span");
  const title = document.createElement("h3");
  const specs = document.createElement("ul");
  const deleteButton = document.createElement("button");

  card.className = "gadget-card";
  card.dataset.id = gadget.id;
  category.className = "card-category";
  category.textContent = gadget.category;
  title.textContent = gadget.name;

  gadget.specs.forEach((spec) => {
    const item = document.createElement("li");
    item.textContent = String(spec);
    specs.append(item);
  });

  deleteButton.className = "delete-card";
  deleteButton.type = "button";
  deleteButton.textContent = "Удалить";
  deleteButton.setAttribute("aria-label", `Удалить ${gadget.name}`);

  card.append(category, title, specs, deleteButton);
  return card;
}

function renderGadgets() {
  gadgetList.replaceChildren();
  gadgets.forEach((gadget) => gadgetList.append(createCard(gadget)));
  countLabel.textContent = getCountText(gadgets.length);
  emptyState.hidden = gadgets.length !== 0 || !isListVisible;
  removeLastButton.disabled = gadgets.length === 0;
  gadgetList.classList.toggle("is-hidden", !isListVisible);
  visibilityButton.textContent = isListVisible ? "Скрыть список" : "Показать список";
  visibilityButton.setAttribute("aria-expanded", String(isListVisible));
}

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeLabel.textContent = isDark ? "Светлая тема" : "Тёмная тема";
  themeButton.setAttribute("aria-pressed", String(isDark));
  localStorage.setItem(themeKey, isDark ? "dark" : "light");
}

function showMessage(text) {
  formMessage.textContent = text;
  window.setTimeout(() => {
    if (formMessage.textContent === text) {
      formMessage.textContent = "";
    }
  }, 2200);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const category = categoryInput.value.trim();
  const specs = specsInput.value
    .split(",")
    .map((spec) => spec.trim())
    .filter(Boolean);

  if (!name || !category || specs.length === 0) {
    showMessage("Заполните все поля");
    return;
  }

  gadgets.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    category,
    specs
  });
  isListVisible = true;
  saveGadgets();
  localStorage.setItem(visibilityKey, "true");
  renderGadgets();
  form.reset();
  nameInput.focus();
  showMessage("Гаджет добавлен");
});

gadgetList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-card");
  if (!deleteButton) {
    return;
  }

  const card = deleteButton.closest(".gadget-card");
  if (!card) {
    return;
  }

  gadgets = gadgets.filter((gadget) => gadget.id !== card.dataset.id);
  saveGadgets();
  renderGadgets();
});

removeLastButton.addEventListener("click", () => {
  if (gadgets.length === 0) {
    return;
  }
  gadgets.pop();
  saveGadgets();
  renderGadgets();
});

visibilityButton.addEventListener("click", () => {
  isListVisible = !isListVisible;
  localStorage.setItem(visibilityKey, String(isListVisible));
  renderGadgets();
});

themeButton.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

const savedTheme = localStorage.getItem(themeKey);
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
setTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme);
renderGadgets();
