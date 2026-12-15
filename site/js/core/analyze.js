import rules from "./rules.js";
import { analyzeText } from "./textAnalyzer.js";
import { analyzeUrl, extractUrls } from "./urlAnalyzer.js";
import { scoreVerdict } from "./scoring.js";

const MAX_LENGTH = 10000;

function emptyVerdict(truncated = false) {
  return {
    level: "safe",
    score: 0,
    categories: [],
    signals: [],
    urls: [],
    advice: "Нечего проверять",
    source: "rules",
    meta: {
      rulesVersion: rules.version,
      truncated
    }
  };
}

export function analyze({ type = "text", value = "" } = {}) {
  if (typeof value !== "string") {
    return emptyVerdict();
  }

  const truncated = value.length > MAX_LENGTH;
  const text = value.slice(0, MAX_LENGTH);

  if (!text.trim()) {
    return emptyVerdict(truncated);
  }

  if (type !== "text" && type !== "url") {
    throw new TypeError('type должен быть "text" или "url"');
  }

  let textSignals = [];
  let urls = [];

  if (type === "text") {
    textSignals = analyzeText(text, rules.textRules);

    const foundUrls = extractUrls(text);

    urls = foundUrls.map(url =>
      analyzeUrl(url, rules.urlRules)
    );
  } else {
    urls = [analyzeUrl(text, rules.urlRules)];
  }

  const urlSignals = urls.flatMap(result =>
    result.signals
  );

  const allSignals = [
    ...textSignals,
    ...urlSignals
  ];

  const result = scoreVerdict(allSignals, rules);

  return {
    ...result,
    urls,
    source: "rules",
    meta: {
      rulesVersion: rules.version,
      truncated
    }
  };
}

export function analyzeBatch(items = []) {
  if (!Array.isArray(items)) {
    throw new TypeError("items должен быть массивом");
  }

  const results = items.map((item, index) => {
    const text = typeof item.text === "string"
      ? item.text
      : "";

    return {
      id: item.id != null ? String(item.id) : String(index + 1),
      ...(item.author != null
        ? { author: String(item.author) }
        : {}),
      text,
      verdict: analyze({
        type: "text",
        value: text
      })
    };
  });

  const summary = {
    total: results.length,
    safe: 0,
    suspicious: 0,
    danger: 0
  };

  for (const item of results) {
    summary[item.verdict.level]++;
  }

  return {
    items: results,
    summary
  };
}
