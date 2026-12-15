import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { analyze } from "../site/js/core/analyze.js";

// Читаем исходный CSV без изменения его содержимого.
const csvPath = fileURLToPath(
  new URL("./cases.csv", import.meta.url)
);

const csvText = readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");

// Минимальный CSV-парсер: поддерживает кавычки,
// запятые внутри полей и экранированные кавычки.
function parseCsv(source) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];

    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }

      continue;
    }

    if (char === '"' && field.length === 0) {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (inQuotes) {
    throw new Error("CSV содержит незакрытую кавычку");
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((item) =>
    item.some((value) => value.trim() !== "")
  );
}

const rows = parseCsv(csvText);
const [header, ...cases] = rows;

test("CSV содержит корректную структуру и достаточное число кейсов", () => {
  assert.deepEqual(
    header,
    ["text", "expected_level", "expected_category"]
  );

  assert.ok(
    cases.length >= 30,
    `Ожидалось минимум 30 кейсов, получено: ${cases.length}`
  );

  const safeCount = cases.filter(
    (item) => item[1] === "safe"
  ).length;

  assert.ok(
    safeCount >= 10,
    `Ожидалось минимум 10 safe-кейсов, получено: ${safeCount}`
  );

  for (const [index, item] of cases.entries()) {
    assert.equal(
      item.length,
      3,
      `Строка ${index + 2}: ожидалось 3 поля, получено ${item.length}`
    );

    assert.ok(
      item[0].trim().length > 0,
      `Строка ${index + 2}: пустой текст`
    );

    assert.ok(
      ["safe", "suspicious", "danger"].includes(item[1]),
      `Строка ${index + 2}: неизвестный уровень "${item[1]}"`
    );
  }
});

test("все CSV-кейсы соответствуют ожидаемым вердиктам", async (t) => {
  for (const [index, item] of cases.entries()) {
    const [text, expectedLevel, expectedCategory] = item;

    await t.test(`Кейс ${index + 1}: ${text.slice(0, 55)}`, () => {
      const result = analyze({
        type: "text",
        value: text
      });

      assert.equal(
        result.level,
        expectedLevel,
        `Ожидался уровень ${expectedLevel}, получен ${result.level}`
      );

      if (expectedCategory) {
        assert.ok(
          result.categories.includes(expectedCategory),
          `Не найдена ожидаемая категория: ${expectedCategory}. ` +
          `Получены категории: ${result.categories.join(", ") || "нет"}`
        );
      }
    });
  }
});
