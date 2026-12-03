import { test } from "node:test";
import assert from "node:assert/strict";
import { validateOptions, generatePassword, passwordStrength, loadTheme, saveTheme, SETS } from "../src/logic.js";

const base = { length: 12, lower: true, upper: true, digits: true, symbols: false };

function memoryStorage() {
  const data = {};
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
}

test("US-1: пароль имеет ровно заданную длину", () => {
  assert.equal(generatePassword(base).length, 12);
  assert.equal(generatePassword({ ...base, length: 20 }).length, 20);
});

test("US-1: граничные значения длины 8 и 32 принимаются, 7 и 33 - нет", () => {
  assert.equal(validateOptions({ ...base, length: 8 }), null);
  assert.equal(validateOptions({ ...base, length: 32 }), null);
  assert.notEqual(validateOptions({ ...base, length: 7 }), null);
  assert.notEqual(validateOptions({ ...base, length: 33 }), null);
});

test("US-2: пароль содержит только выбранные типы символов", () => {
  const pwd = generatePassword({ length: 16, lower: false, upper: false, digits: true, symbols: false });
  assert.match(pwd, /^[0-9]{16}$/);
});

test("US-2: в пароле есть хотя бы один символ каждого выбранного типа", () => {
  for (let i = 0; i < 50; i++) {
    const pwd = generatePassword({ length: 8, lower: true, upper: true, digits: true, symbols: true });
    for (const set of Object.values(SETS)) assert.ok([...pwd].some((c) => set.includes(c)));
  }
});

test("US-2: без выбранных типов символов пароль не создается", () => {
  const opts = { length: 12, lower: false, upper: false, digits: false, symbols: false };
  assert.equal(validateOptions(opts), "Выберите хотя бы один тип символов");
  assert.throws(() => generatePassword(opts));
});

test("US-3: оценка надежности пароля", () => {
  assert.equal(passwordStrength("abcdefgh"), "слабый");
  assert.equal(passwordStrength("abcdefgh1234"), "средний");
  assert.equal(passwordStrength("Abcdefgh12345678"), "надежный");
});

test("US-5: выбранная тема сохраняется и загружается", () => {
  const storage = memoryStorage();
  assert.equal(loadTheme(storage), "light");
  saveTheme(storage, "dark");
  assert.equal(loadTheme(storage), "dark");
});
