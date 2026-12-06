<script setup>
import { AlertCircle, CheckCircle } from "lucide-vue-next";
import { useToast } from "../composables/useToast";
const { isVisible, message, type } = useToast();
</script>

<template>
  <div class="toast-motion fixed bottom-4 left-4 right-4 z-[60] flex items-center gap-3 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-zinc-950 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:left-auto sm:right-6 sm:max-w-sm" :class="isVisible ? 'is-visible' : 'pointer-events-none'" role="status" aria-live="polite">
    <CheckCircle v-if="type === 'success'" class="h-5 w-5 shrink-0 text-green-700 dark:text-green-400" aria-hidden="true" />
    <AlertCircle v-else class="h-5 w-5 shrink-0 text-red-700 dark:text-red-400" aria-hidden="true" />
    <span class="text-sm font-medium">{{ message }}</span>
  </div>
</template>
