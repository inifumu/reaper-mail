<script setup>
import { MailOpen, Moon, Sun } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";
import { useTheme } from "../composables/useTheme";
import LanguageMenu from "./LanguageMenu.vue";

const { isDark, toggleTheme } = useTheme();
const { t } = useI18n();
</script>

<template>
  <header class="app-header sticky top-0 z-20 border-b backdrop-blur-md">
    <div class="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
      <a href="/" class="brand-link focus-ring flex items-center gap-2 rounded-md text-[#18181b] dark:text-[#f4f4f5]" aria-label="reaper/mail">
        <MailOpen class="h-5 w-5 text-[#5c6ad2]" aria-hidden="true" />
        <h1 class="text-lg font-semibold tracking-tight">reaper/mail</h1>
      </a>
      <div class="flex items-center gap-1">
        <LanguageMenu />
        <button type="button" class="theme-toggle focus-ring group -mr-2 flex items-center gap-3 rounded-lg px-2 py-1.5" :aria-label="t('header.theme')" :title="t('header.theme')" @click="toggleTheme">
          <component :is="isDark ? Moon : Sun" class="h-5 w-5 text-[#71717a] transition-all duration-300 group-hover:scale-110 group-hover:text-[#5c6ad2] dark:text-[#a1a1aa]" aria-hidden="true" />
          <span class="theme-track" aria-hidden="true"><span class="theme-knob" :class="{ 'is-dark': isDark }" /></span>
        </button>
      </div>
    </div>
  </header>
</template>
