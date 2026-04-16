<script setup>
import { useTheme } from "../composables/useTheme";
import { MailOpen, Moon, Sun } from "lucide-vue-next";

// Memanggil logika dari Layer 2
const { isDark, toggleTheme } = useTheme();
</script>

<template>
  <header
    class="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10 transition-colors"
  >
    <div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
      <div
        class="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
      >
        <MailOpen class="text-indigo-500 w-5 h-5" />
        <h1 class="font-semibold text-lg tracking-tight">reaper/mail</h1>
      </div>

      <div class="flex items-center">
        <button
          @click="toggleTheme"
          type="button"
          class="flex items-center gap-3 group px-2 py-1.5 -mr-2 rounded-lg transition-all outline-none"
          title="Toggle Theme"
        >
          <div class="flex items-center justify-center">
            <component
              :is="isDark ? Moon : Sun"
              class="w-5 h-5 text-zinc-500 dark:text-zinc-400 group-hover:text-indigo-500 group-hover:scale-110 transition-all duration-300 ease-out"
            />
          </div>

          <div
            class="w-9 h-5 rounded-full bg-zinc-300 dark:bg-zinc-700 relative cursor-pointer transition-all duration-300 ring-0 group-hover:ring-2 ring-indigo-500/30"
          >
            <div
              class="w-3.5 h-3.5 rounded-full absolute top-[3px] transition-all duration-300 ease-out"
              :class="
                isDark
                  ? 'translate-x-[20px] bg-white'
                  : 'translate-x-[3px] bg-zinc-900'
              "
            ></div>
          </div>
        </button>
      </div>
    </div>
  </header>
</template>
