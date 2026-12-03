import { generatePassword, passwordStrength, validateOptions, loadTheme, saveTheme } from "./logic.js";

const $ = (id) => document.getElementById(id);
const output = $("password");
const message = $("message");
const strength = $("strength");

function readOptions() {
  return {
    length: Number($("length").value),
    lower: $("lower").checked,
    upper: $("upper").checked,
    digits: $("digits").checked,
    symbols: $("symbols").checked,
  };
}

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  $("theme").textContent = theme === "dark" ? "Светлая тема" : "Темная тема";
}

$("generate").addEventListener("click", () => {
  const options = readOptions();
  const error = validateOptions(options);
  if (error) {
    message.textContent = error;
    message.className = "message error";
    return;
  }
  const pwd = generatePassword(options);
  output.value = pwd;
  const s = passwordStrength(pwd);
  strength.textContent = "Надежность: " + s;
  strength.dataset.level = s;
  message.textContent = "";
});

$("copy").addEventListener("click", async () => {
  if (!output.value) {
    message.textContent = "Сначала сгенерируйте пароль";
    message.className = "message error";
    return;
  }
  try {
    await navigator.clipboard.writeText(output.value);
    message.textContent = "Пароль скопирован";
    message.className = "message ok";
  } catch {
    message.textContent = "Не удалось скопировать, выделите пароль вручную";
    message.className = "message error";
  }
});

$("length").addEventListener("input", () => { $("length-value").textContent = $("length").value; });

$("theme").addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  saveTheme(localStorage, next);
  applyTheme(next);
});

applyTheme(loadTheme(localStorage));
