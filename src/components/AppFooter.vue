<script setup>
import { useI18n } from "../composables/useI18n";
const { t } = useI18n();
</script>

<template>
  <footer class="footer-surface mt-auto border-t py-6">
    <div class="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-center text-sm md:flex-row md:text-left">
      <p>© 2026 Reaper Mail, {{ t('footer.created') }}</p>
      <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <a class="focus-ring rounded-sm underline decoration-zinc-400 underline-offset-4 hover:text-zinc-950 dark:hover:text-white" href="https://temp-mail.itstachi.workers.dev" target="_blank" rel="noreferrer">{{ t('footer.api') }}</a>
        <span aria-hidden="true">•</span>
        <span>{{ t('footer.supported') }} <a class="focus-ring rounded-sm underline decoration-zinc-400 underline-offset-4 hover:text-[var(--text-main)]" href="https://github.com/vwh/temp-mail" target="_blank" rel="noreferrer">vwh</a></span>
      </div>
    </div>
  </footer>
</template>
