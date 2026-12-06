<script setup>
import { AlertCircle, RotateCcw } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";

const props = defineProps({ error: Object, fallbackKey: { type: String, required: true } });
const emit = defineEmits(["retry"]);
const { t } = useI18n();
</script>

<template>
  <div v-if="error" class="flex flex-col gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200" role="alert">
    <div class="flex items-start gap-3">
      <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        <p class="font-medium">{{ t(fallbackKey) }}</p>
        <p v-if="error.message" class="mt-1 opacity-90">{{ error.message }}</p>
        <p v-if="error.supportedDomains?.length" class="mt-1">{{ t('error.supported', { domains: error.supportedDomains.join(', ') }) }}</p>
      </div>
    </div>
    <button type="button" class="focus-ring control-hit self-start rounded-md border border-red-300 px-3 font-medium hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900/40" @click="emit('retry')">
      <RotateCcw class="mr-2 inline h-4 w-4" aria-hidden="true" />{{ t('common.retry') }}
    </button>
  </div>
</template>
