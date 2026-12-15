import { analyzeBatch } from "../core/analyze.js";

const LEVEL_LABELS = {
  safe: "Безопасно",
  suspicious: "Подозрительно",
  danger: "Опасно"
};

const CATEGORY_LABELS = {
  recruitment: "Вербовка и вовлечение",
  scam: "Мошенничество",
  phishing: "Фишинг",
  dangerous_content: "Опасный контент",
  disinformation: "Дезинформация"
};

const form = document.querySelector("#moderator-form");
const input = document.querySelector("#moderator-input");
const count = document.querySelector("#moderator-count");
const button = document.querySelector("#moderator-button");
const error = document.querySelector("#moderator-error");

const results = document.querySelector("#moderator-results");
const total = document.querySelector("#moderator-total");
const safe = document.querySelector("#moderator-safe");
const suspicious = document.querySelector("#moderator-suspicious");
const danger = document.querySelector("#moderator-danger");

const filter = document.querySelector("#moderator-filter");
const sort = document.querySelector("#moderator-sort");
const visibleCount = document.querySelector("#moderator-visible-count");
const tableBody = document.querySelector("#moderator-table-body");
const exportButton = document.querySelector("#moderator-export");

let currentItems = [];

export function initModerator() {
  input.addEventListener("input", updateInputCount);

  form.addEventListener("submit", handleSubmit);

  filter.addEventListener("change", renderTable);
  sort.addEventListener("change", renderTable);

  exportButton.addEventListener("click", exportCsv);
}

function updateInputCount() {
  const lines = input.value
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  count.textContent = `${lines.length} сообщений`;
}

function handleSubmit(event) {
  event.preventDefault();

  error.hidden = true;
  results.hidden = true;

  const parsedItems = parseMessages(input.value);

  if (parsedItems.length === 0) {
    showError("Добавьте хотя бы одно непустое сообщение.");
    return;
  }

  button.disabled = true;
  button.textContent = "Анализируем...";

  try {
    const batchResult = analyzeBatch(parsedItems);

    currentItems = Array.isArray(batchResult.items)
      ? batchResult.items
      : [];

    renderSummary(batchResult.summary);
    renderTable();

    results.hidden = false;
  } catch (err) {
    console.error("Ошибка пакетного анализа:", err);
    showError("Не удалось проверить список. Попробуйте ещё раз.");
  } finally {
    button.disabled = false;
    button.textContent = "Проверить список";
  }
}

/**
 * Разбирает ввод:
 * - одна строка — одно сообщение;
 * - «Автор: текст» — сообщение с указанным автором.
 */
function parseMessages(value) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const authorMatch = line.match(/^([^:]{1,40}):\s+(.+)$/u);

      let author = `Сообщение ${index + 1}`;
      let text = line;

      if (authorMatch) {
        author = authorMatch[1].trim();
        text = authorMatch[2].trim();
      }

      return {
        id: String(index + 1),
        author,
        text
      };
    });
}

function renderSummary(summary = {}) {
  total.textContent = String(summary.total ?? currentItems.length);
  safe.textContent = String(summary.safe ?? 0);
  suspicious.textContent = String(summary.suspicious ?? 0);
  danger.textContent = String(summary.danger ?? 0);

  const hasExportableItems = currentItems.some(
    (item) => item.verdict?.level === "suspicious"
      || item.verdict?.level === "danger"
  );

  exportButton.disabled = !hasExportableItems;
}

function renderTable() {
  tableBody.replaceChildren();

  let items = [...currentItems];

  if (filter.value !== "all") {
    items = items.filter(
      (item) => item.verdict?.level === filter.value
    );
  }

  if (sort.value === "risk-desc") {
    items.sort(
      (a, b) => (b.verdict?.score ?? 0) - (a.verdict?.score ?? 0)
    );
  }

  if (sort.value === "risk-asc") {
    items.sort(
      (a, b) => (a.verdict?.score ?? 0) - (b.verdict?.score ?? 0)
    );
  }

  visibleCount.textContent =
    `Показано сообщений: ${items.length} из ${currentItems.length}`;

  if (items.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 5;
    cell.textContent = "Нет сообщений для выбранного фильтра.";

    row.append(cell);
    tableBody.append(row);
    return;
  }

  for (const item of items) {
    tableBody.append(createTableRow(item));
  }
}

function createTableRow(item) {
  const verdict = item.verdict || {};
  const row = document.createElement("tr");

  appendCell(row, item.author || "Неизвестно");

  const levelCell = document.createElement("td");
  const levelBadge = document.createElement("span");

  levelBadge.className = `moderator-level ${levelClass(verdict.level)}`;
  levelBadge.textContent = LEVEL_LABELS[verdict.level] || "Неизвестно";

  levelCell.append(levelBadge);
  row.append(levelCell);

  appendCell(row, `${Math.round((verdict.score ?? 0) * 100)}%`);

  const detailsCell = document.createElement("td");
  const categories = Array.isArray(verdict.categories)
    ? verdict.categories
    : [];

  const signals = Array.isArray(verdict.signals)
    ? verdict.signals
    : [];

  const categoryText = categories
    .map((category) => CATEGORY_LABELS[category] || category)
    .join(", ");

  const signalText = signals
    .map((signal) => signal.text)
    .filter(Boolean)
    .join("; ");

  const details = document.createElement("p");
  details.textContent = categoryText || "Категории не определены";

  const signalDetails = document.createElement("p");
  signalDetails.textContent = signalText || "Сигналы не обнаружены";

  detailsCell.append(details, signalDetails);
  row.append(detailsCell);

  appendCell(row, item.text || "");

  return row;
}

function appendCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = String(value);
  row.append(cell);
}

function levelClass(level) {
  if (level === "danger") {
    return "level-danger";
  }

  if (level === "suspicious") {
    return "level-suspicious";
  }

  return "level-safe";
}

function exportCsv() {
  const exportableItems = currentItems.filter(
    (item) => item.verdict?.level === "suspicious"
      || item.verdict?.level === "danger"
  );

  if (exportableItems.length === 0) {
    return;
  }

  const headers = [
    "id",
    "author",
    "level",
    "score",
    "categories",
    "signals",
    "text"
  ];

  const rows = exportableItems.map((item) => {
    const verdict = item.verdict || {};

    return [
      item.id ?? "",
      item.author ?? "",
      verdict.level ?? "",
      verdict.score ?? 0,
      (verdict.categories || []).join(";"),
      (verdict.signals || [])
        .map((signal) => signal.text)
        .filter(Boolean)
        .join(";"),
      item.text ?? ""
    ];
  });

  const csv = [
    headers,
    ...rows
  ]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\r\n");

  // BOM помогает табличным редакторам корректно распознать UTF-8.
  const blob = new Blob(
    ["\uFEFF", csv],
    { type: "text/csv;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "shield-moderation.csv";

  document.body.append(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function escapeCsvValue(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}
