<script setup>
import { computed } from "vue";
import { ArrowLeft, Download, LoaderCircle, Paperclip, Trash2 } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";
import { useMail } from "../composables/useMail";
import InlineError from "./InlineError.vue";

const { selectedEmail, isLoadingSingle, detailError, deletingEmailIds, deletingAttachmentIds, closeEmail, deleteSingleEmail, deleteAttachment, openEmail, getDownloadUrl } = useMail();
const { locale, t } = useI18n();
const dateLocale = computed(() => ({ id: "id-ID", en: "en-US", es: "es-ES", zh: "zh-CN", hi: "hi-IN" })[locale.value]);

async function confirmDelete() {
  if (confirm(t("confirm.deleteEmail"))) await deleteSingleEmail(selectedEmail.value.id);
}
async function confirmDeleteAttachment(attachment) {
  if (confirm(t("confirm.deleteAttachment", { filename: attachment.filename }))) await deleteAttachment(attachment);
}
function formatDate(timestamp) {
  return timestamp ? new Date(timestamp * 1000).toLocaleString(dateLocale.value, { dateStyle: "long", timeStyle: "short" }) : "";
}
function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}
</script>

<template>
  <section v-if="selectedEmail" class="flex min-h-0 w-full flex-1 flex-col" aria-labelledby="message-subject">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
      <button type="button" class="focus-ring control-hit flex items-center gap-2 rounded-md px-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white" @click="closeEmail"><ArrowLeft class="h-4 w-4" aria-hidden="true" />{{ t('email.back') }}</button>
      <button type="button" class="focus-ring control-hit flex items-center gap-2 rounded-md border border-transparent px-3 text-sm font-medium text-red-700 hover:border-red-300 hover:bg-red-50 disabled:opacity-50 dark:text-red-300 dark:hover:border-red-900 dark:hover:bg-red-950" :disabled="deletingEmailIds.has(selectedEmail.id)" @click="confirmDelete"><LoaderCircle v-if="deletingEmailIds.has(selectedEmail.id)" class="h-4 w-4 animate-spin" aria-hidden="true" /><Trash2 v-else class="h-4 w-4" aria-hidden="true" />{{ t('email.delete') }}</button>
    </div>

    <article class="relative flex min-h-[520px] flex-1 flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#15171e] md:p-8">
      <div v-if="isLoadingSingle" class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl bg-white/90 dark:bg-[#15171e]/90" role="status"><LoaderCircle class="calm-spinner h-8 w-8 text-indigo-500" aria-hidden="true" /><span class="text-sm text-zinc-700 dark:text-zinc-300">{{ t('email.loading') }}</span></div>
      <InlineError :error="detailError" fallback-key="error.detail" class="mb-5" @retry="openEmail(selectedEmail)" />
      <header class="mb-5 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <h2 id="message-subject" class="mb-4 break-words text-xl font-semibold text-zinc-950 dark:text-zinc-100 md:text-2xl">{{ selectedEmail.subject || t('email.noSubject') }}</h2>
        <div class="flex flex-col justify-between gap-4 text-sm md:flex-row">
          <dl class="grid min-w-0 grid-cols-[auto_1fr] gap-x-3 gap-y-1.5"><dt class="text-zinc-600 dark:text-zinc-400">{{ t('email.from') }}</dt><dd class="break-all font-mono text-zinc-950 dark:text-zinc-100">{{ selectedEmail.from_address }}</dd><dt class="text-zinc-600 dark:text-zinc-400">{{ t('email.to') }}</dt><dd class="break-all font-mono text-zinc-950 dark:text-zinc-100">{{ selectedEmail.to_address || t('email.me') }}</dd></dl>
          <div class="flex shrink-0 flex-col items-start gap-2 text-zinc-600 dark:text-zinc-400 md:items-end"><time>{{ formatDate(selectedEmail.received_at) }}</time><span v-if="selectedEmail.attachments?.length" class="flex items-center gap-1 rounded border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"><Paperclip class="h-3 w-3" aria-hidden="true" />{{ t('attachment.count', { count: selectedEmail.attachments.length }) }}</span></div>
        </div>
      </header>

      <div v-if="selectedEmail.attachments?.length" class="mb-5 flex flex-wrap gap-3">
        <div v-for="attachment in selectedEmail.attachments" :key="attachment.id" class="flex min-w-0 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100 p-2 dark:border-zinc-700 dark:bg-[#0e1015]">
          <a :href="getDownloadUrl(attachment.id)" class="focus-ring flex min-w-0 items-center gap-3 rounded-md p-1" :aria-label="t('attachment.download', { filename: attachment.filename })"><Download class="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" /><span class="min-w-0"><span class="block max-w-48 truncate text-sm font-medium text-zinc-950 dark:text-zinc-100">{{ attachment.filename }}</span><span class="block text-xs text-zinc-600 dark:text-zinc-400">{{ formatBytes(attachment.size) }}</span></span></a>
          <button type="button" class="danger-icon-button focus-ring control-hit rounded-md p-2 disabled:opacity-50" :disabled="deletingAttachmentIds.has(attachment.id)" :aria-label="t('attachment.delete', { filename: attachment.filename })" @click="confirmDeleteAttachment(attachment)"><LoaderCircle v-if="deletingAttachmentIds.has(attachment.id)" class="h-4 w-4 animate-spin" aria-hidden="true" /><Trash2 v-else class="h-4 w-4" aria-hidden="true" /></button>
        </div>
      </div>

      <div class="flex min-h-[360px] flex-1 overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800">
        <iframe v-if="selectedEmail.html" :srcdoc="selectedEmail.html" class="min-h-[440px] w-full flex-1 border-0 bg-white" sandbox title="Email content" />
        <pre v-else-if="selectedEmail.text" class="w-full overflow-auto whitespace-pre-wrap p-5 font-sans text-sm text-zinc-900">{{ selectedEmail.text }}</pre>
        <div v-else class="flex flex-1 items-center justify-center p-8 text-center text-sm text-zinc-600">{{ t('email.empty') }}</div>
      </div>
    </article>
  </section>
</template>
