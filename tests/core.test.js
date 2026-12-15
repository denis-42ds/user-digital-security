import test from "node:test";
import assert from "node:assert/strict";

import {
  analyze,
  analyzeBatch
} from "../site/js/core/analyze.js";

import { normalizeText } from "../site/js/core/normalize.js";
import { extractUrls } from "../site/js/core/urlAnalyzer.js";

test("пустое сообщение безопасно", () => {
  const result = analyze({
    type: "text",
    value: "   "
  });

  assert.equal(result.level, "safe");
  assert.equal(result.score, 0);
  assert.deepEqual(result.signals, []);
  assert.equal(result.advice, "Нечего проверять");
});

test("нормализация приводит латинские символы к похожим кириллическим", () => {
  const result = normalizeText("ПРИВЕТ");

  assert.equal(result, "привет");
});

test("нормализация удаляет разделители внутри слов", () => {
  const result = normalizeText("с р о ч н о");

  assert.equal(result, "срочно");
});

test("обычное сообщение не получает опасных сигналов", () => {
  const result = analyze({
    type: "text",
    value: "Завтра встречаемся в библиотеке после занятий."
  });

  assert.equal(result.level, "safe");
  assert.equal(result.signals.length, 0);
});

test("запрос кода из SMS определяется", () => {
  const result = analyze({
    type: "text",
    value: "Сообщи код из SMS для подтверждения операции."
  });

  assert.ok(
    result.signals.some(signal =>
      signal.id === "scam_code_request"
    )
  );
});

test("критический сигнал не позволяет получить safe", () => {
  const result = analyze({
    type: "text",
    value: "Сообщи код из SMS."
  });

  assert.notEqual(result.level, "safe");
});

test("предложение с секретностью определяется", () => {
  const result = analyze({
    type: "text",
    value: "Никому не говори, решай прямо сейчас."
  });

  assert.ok(
    result.categories.includes("recruitment")
  );
});

test("обнаруживается запрос пароля", () => {
  const result = analyze({
    type: "text",
    value: "Отправь свой пароль в ответном сообщении."
  });

  assert.ok(
    result.signals.some(signal =>
      signal.id === "phish_data_prompt"
    )
  );
});

test("из текста извлекаются URL", () => {
  const urls = extractUrls(
    "Проверь адрес https://example.com/login перед переходом."
  );

  assert.deepEqual(urls, [
    "https://example.com/login"
  ]);
});

test("обычный URL не получает подозрительных сигналов", () => {
  const result = analyze({
    type: "url",
    value: "https://example.com"
  });

  assert.equal(result.level, "safe");
  assert.equal(result.signals.length, 0);
});

test("punycode определяется локально", () => {
  const result = analyze({
    type: "url",
    value: "https://xn--e1afmkfd.example.com"
  });

  assert.ok(
    result.signals.some(signal =>
      signal.id === "url_punycode"
    )
  );
});

test("IP вместо домена определяется", () => {
  const result = analyze({
    type: "url",
    value: "https://192.0.2.10/account"
  });

  assert.ok(
    result.signals.some(signal =>
      signal.id === "url_ip_host"
    )
  );
});

test("длинное сообщение ограничивается 10000 символами", () => {
  const result = analyze({
    type: "text",
    value: "а".repeat(15000)
  });

  assert.equal(result.meta.truncated, true);
});

test("пакетная проверка сохраняет порядок", () => {
  const result = analyzeBatch([
    { id: "a", text: "Обычное сообщение." },
    { id: "b", text: "Сообщи код из SMS." }
  ]);

  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].id, "a");
  assert.equal(result.items[1].id, "b");
  assert.equal(
    result.summary.total,
    2
  );
});

test("сумма уровней пакетной проверки равна количеству сообщений", () => {
  const result = analyzeBatch([
    { text: "Обычное сообщение." },
    { text: "Привет, увидимся завтра." },
    { text: "Сообщи код из SMS." }
  ]);

  const sum =
    result.summary.safe +
    result.summary.suspicious +
    result.summary.danger;

  assert.equal(sum, result.summary.total);
});

test("неподдерживаемый тип вызывает понятную ошибку", () => {
  assert.throws(
    () => analyze({
      type: "image",
      value: "test"
    }),
    TypeError
  );
});

test("неверный URL не ломает ядро", () => {
  const result = analyze({
    type: "url",
    value: "http://"
  });

  assert.equal(result.level, "safe");
});

test("проверка не изменяет исходный текст", () => {
  const original = "Сообщи код из SMS.";

  analyze({
    type: "text",
    value: original
  });

  assert.equal(original, "Сообщи код из SMS.");
});

test("предложение легко заработать определяется как мошеннический признак", () => {
  const verdict = analyze({
    type: "text",
    value: "Предлагаем легко заработать."
  });

  assert.equal(verdict.level, "suspicious");
  assert.ok(verdict.categories.includes("scam"));
  assert.ok(
    verdict.signals.some((signal) => signal.id === "scam_easy_money")
  );
});

test("просьба сообщить код подтверждения определяется как опасная", () => {
  const verdict = analyze({
    type: "text",
    value: "Срочно сообщите код подтверждения."
  });

  assert.equal(verdict.level, "danger");
  assert.ok(verdict.categories.includes("scam"));

  const codeSignal = verdict.signals.find(
    (signal) => signal.id === "scam_code_request"
  );

  assert.ok(codeSignal, "Должен сработать сигнал запроса кода");
  assert.equal(codeSignal.critical, true);
});
