<script setup>
import { useToast } from "../composables/useToast";
import { CheckCircle, AlertCircle } from "lucide-vue-next";

// Menyadap state global dari Layer 2
const { isVisible, message, type } = useToast();
</script>

<template>
  <div
    class="fixed bottom-6 right-6 transition-all duration-300 border px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50"
    :class="[
      isVisible
        ? 'translate-y-0 opacity-100'
        : 'translate-y-24 opacity-0 pointer-events-none',
      'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100',
    ]"
  >
    <div class="flex-shrink-0">
      <CheckCircle v-if="type === 'success'" class="w-5 h-5 text-green-500" />
      <AlertCircle v-else class="w-5 h-5 text-red-500" />
    </div>
    <span class="text-sm font-medium">{{ message }}</span>
  </div>
</template>
