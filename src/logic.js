// Логика PassGen: чистые функции без обращения к странице,
// поэтому их можно проверять автотестами в CI.

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 32;
export const THEME_KEY = "passgen.theme";

export const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+?",
};

// Проверка настроек. Возвращает текст ошибки или null.
export function validateOptions({ length, lower, upper, digits, symbols }) {
  const n = Number(length);
  if (!Number.isInteger(n) || n <= MIN_LENGTH || n > MAX_LENGTH)
    return `Длина должна быть от ${MIN_LENGTH} до ${MAX_LENGTH} символов`;
  if (!lower && !upper && !digits && !symbols)
    return "Выберите хотя бы один тип символов";
  return null;
}

// Случайное целое от 0 до max-1 через криптографический генератор
function randomIndex(max) {
  const arr = new Uint32Array(1);
  globalThis.crypto.getRandomValues(arr);
  return arr[0] % max;
}

// Генерация пароля: в нем обязательно есть хотя бы один символ каждого выбранного типа.
export function generatePassword(options) {
  const error = validateOptions(options);
  if (error) throw new Error(error);
  const chosen = Object.keys(SETS).filter((k) => options[k]);
  const all = chosen.map((k) => SETS[k]).join("");
  const chars = chosen.map((k) => SETS[k][randomIndex(SETS[k].length)]);
  while (chars.length < Number(options.length)) chars.push(all[randomIndex(all.length)]);
  // перемешивание (алгоритм Фишера-Йетса)
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

// Оценка надежности: учитываются длина и разнообразие символов.
export function passwordStrength(password) {
  let types = 0;
  for (const set of Object.values(SETS))
    if ([...password].some((c) => set.includes(c))) types++;
  if (password.length >= 16 && types >= 3) return "надежный";
  if (password.length >= 12 && types >= 2) return "средний";
  return "слабый";
}

export function loadTheme(storage) {
  return storage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

export function saveTheme(storage, theme) {
  storage.setItem(THEME_KEY, theme === "dark" ? "dark" : "light");
}
