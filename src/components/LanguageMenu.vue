<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Check, ChevronDown, Languages } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";

const { locale, currentLocale, locales, setLocale, t } = useI18n();
const open = ref(false);
const root = ref(null);
function closeOnEscape(event) {
  if (event.key === "Escape") open.value = false;
}
function closeOnOutsidePointer(event) {
  if (open.value && !root.value?.contains(event.target)) open.value = false;
}
onMounted(() => {
  window.addEventListener("keydown", closeOnEscape);
  document.addEventListener("pointerdown", closeOnOutsidePointer);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", closeOnEscape);
  document.removeEventListener("pointerdown", closeOnOutsidePointer);
});
function choose(code) {
  setLocale(code);
  open.value = false;
}
</script>

<template>
  <div ref="root" class="relative">
    <button type="button" class="language-trigger focus-ring flex h-8 items-center gap-1 rounded-lg px-1.5 text-[#71717a] dark:text-[#a1a1aa]" :class="{ 'is-open': open }" :aria-label="t('header.language')" :title="t('header.language')" :aria-expanded="open" aria-haspopup="listbox" @click="open = !open">
      <Languages class="h-4 w-4" aria-hidden="true" /><span class="text-xs font-medium">{{ currentLocale.short }}</span><ChevronDown class="h-3.5 w-3.5 transition-transform duration-150" :class="{ 'rotate-180': open }" aria-hidden="true" />
    </button>
    <div v-if="open" class="dropdown-surface absolute right-0 top-[calc(100%+8px)] z-40 min-w-48 overflow-hidden rounded-lg border py-1 shadow-2xl" role="listbox" :aria-label="t('header.language')">
      <button v-for="item in locales" :key="item.code" type="button" role="option" :aria-selected="locale === item.code" class="focus-ring flex min-h-10 w-full items-center justify-between gap-4 px-3 text-left text-sm text-[#71717a] transition-colors duration-150 hover:bg-[#e4e4e7] hover:text-[#18181b] dark:text-[#a1a1aa] dark:hover:bg-[#1a1d24] dark:hover:text-[#f4f4f5]" @click="choose(item.code)">
        <span>{{ item.label }}</span><Check v-if="locale === item.code" class="h-4 w-4 text-[#5c6ad2]" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
