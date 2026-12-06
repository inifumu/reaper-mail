import { computed, ref, watch } from "vue";
import { messages, SUPPORTED_LOCALES } from "../i18n/messages";

const STORAGE_KEY = "reaper_locale";
const supportedCodes = new Set(SUPPORTED_LOCALES.map(({ code }) => code));

function safeRead() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function safeWrite(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Language still changes in memory when storage is unavailable.
  }
}

export function detectLocale(languages = []) {
  for (const language of languages) {
    const code = String(language).toLowerCase().split("-")[0];
    if (supportedCodes.has(code)) return code;
  }
  return "en";
}

export function translate(locale, key, params = {}) {
  const template = messages[locale]?.[key] ?? messages.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? `{${name}}`));
}

const initialLocale = safeRead();
const locale = ref(
  supportedCodes.has(initialLocale)
    ? initialLocale
    : detectLocale(typeof navigator === "undefined" ? [] : navigator.languages),
);

watch(
  locale,
  (value) => {
    safeWrite(value);
    if (typeof document !== "undefined") {
      document.documentElement.lang = value === "zh" ? "zh-CN" : value;
      document.title = translate(value, "app.title");
    }
  },
  { immediate: true },
);

export function useI18n() {
  const currentLocale = computed(() =>
    SUPPORTED_LOCALES.find(({ code }) => code === locale.value),
  );
  const setLocale = (value) => {
    if (supportedCodes.has(value)) locale.value = value;
  };
  const t = (key, params) => translate(locale.value, key, params);

  return { locale, currentLocale, locales: SUPPORTED_LOCALES, setLocale, t };
}
