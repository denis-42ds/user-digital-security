const CONFUSABLES = {
  a: "а",
  c: "с",
  e: "е",
  o: "о",
  p: "р",
  x: "х",
  y: "у",
  k: "к",
  m: "м",
  t: "т",
  b: "в",
  h: "н"
};

export function normalizeText(value) {
  if (typeof value !== "string") return "";

  let text = value.toLowerCase().normalize("NFKC");

  // Меняем похожие латинские буквы только в смешанных словах.
  text = text.replace(/[a-zа-яё]+/g, word => {
    if (!/[а-яё]/.test(word)) return word;

    return word.replace(/[a-z]/g, char =>
      CONFUSABLES[char] || char
    );
  });

  // Склеиваем последовательности из трёх и более раздельных букв.
  // Обычные слова и сочетания вроде «в секрете» не затрагиваем.
  text = text.replace(
    /(^|[\s._*-])([а-яё](?:[\s._*-]+[а-яё]){2,})(?=$|[\s._*-])/g,
    (_, boundary, letters) =>
      boundary + letters.replace(/[\s._*-]+/g, "")
  );

  return text.replace(/\s+/g, " ").trim();
}
