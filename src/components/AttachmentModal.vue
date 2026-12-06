<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import { Download, LoaderCircle, Paperclip, Trash2, X } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";
import { useMail } from "../composables/useMail";
import InlineError from "./InlineError.vue";

const { isAttachmentModalOpen, allAttachments, isLoadingAttachments, attachmentError, deletingAttachmentIds, closeAttachments, openAttachments, deleteAttachment, getDownloadUrl } = useMail();
const { t } = useI18n();
const closeButton = ref(null);
let previousFocus = null;

watch(isAttachmentModalOpen, async (open) => {
  if (open) {
    previousFocus = document.activeElement;
    document.body.classList.add("overflow-hidden");
    await nextTick();
    closeButton.value?.focus();
  } else {
    document.body.classList.remove("overflow-hidden");
    previousFocus?.focus?.();
  }
});
function onKeydown(event) {
  if (!isAttachmentModalOpen.value) return;
  if (event.key === "Escape") {
    closeAttachments();
    return;
  }
  if (event.key !== "Tab") return;
  const dialog = closeButton.value?.closest('[role="dialog"]');
  const focusable = [...(dialog?.querySelectorAll('button:not(:disabled), a[href]') || [])];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
window.addEventListener("keydown", onKeydown);
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.classList.remove("overflow-hidden");
});
async function confirmDelete(attachment) {
  if (confirm(t("confirm.deleteAttachment", { filename: attachment.filename }))) await deleteAttachment(attachment);
}
function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-shell">
      <div v-if="isAttachmentModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="attachments-title">
      <button type="button" class="modal-backdrop absolute inset-0 cursor-default bg-zinc-950/60 backdrop-blur-sm" :aria-label="t('common.close')" @click="closeAttachments" />
      <section class="modal-panel relative flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-[#15171e]">
        <header class="flex items-start justify-between gap-4 border-b border-zinc-200 p-5 dark:border-zinc-800">
          <div><h2 id="attachments-title" class="font-semibold text-zinc-950 dark:text-zinc-100">{{ t('attachment.title') }}</h2><p class="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{{ t('attachment.count', { count: allAttachments.length }) }}</p></div>
          <button ref="closeButton" type="button" class="focus-ring control-hit rounded-md p-2 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white" :aria-label="t('common.close')" @click="closeAttachments"><X class="h-5 w-5" aria-hidden="true" /></button>
        </header>
        <div class="min-h-56 overflow-y-auto">
          <div v-if="isLoadingAttachments" class="state-panel border-0" role="status"><LoaderCircle class="calm-spinner h-7 w-7 text-indigo-500" aria-hidden="true" /><p>{{ t('attachment.loading') }}</p></div>
          <InlineError v-else-if="attachmentError" :error="attachmentError" fallback-key="error.attachments" class="m-5" @retry="openAttachments" />
          <div v-else-if="!allAttachments.length" class="state-panel border-0"><Paperclip class="h-8 w-8 text-zinc-600 dark:text-zinc-400" aria-hidden="true" /><p>{{ t('attachment.empty') }}</p></div>
          <ul v-else class="divide-y divide-zinc-200 dark:divide-zinc-800">
            <li v-for="attachment in allAttachments" :key="attachment.id" class="flex items-center justify-between gap-3 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-800/70">
              <div class="min-w-0"><p class="truncate text-sm font-medium text-zinc-950 dark:text-zinc-100">{{ attachment.filename }}</p><p class="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{{ formatBytes(attachment.size) }} · {{ attachment.content_type }}</p></div>
              <div class="flex shrink-0 items-center gap-1"><a :href="getDownloadUrl(attachment.id)" class="focus-ring control-hit flex items-center rounded-md p-2 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-white" :aria-label="t('attachment.download', { filename: attachment.filename })"><Download class="h-4 w-4" aria-hidden="true" /></a><button type="button" class="danger-icon-button focus-ring control-hit rounded-md p-2 disabled:opacity-50" :disabled="deletingAttachmentIds.has(attachment.id)" :aria-label="t('attachment.delete', { filename: attachment.filename })" @click="confirmDelete(attachment)"><LoaderCircle v-if="deletingAttachmentIds.has(attachment.id)" class="h-4 w-4 animate-spin" aria-hidden="true" /><Trash2 v-else class="h-4 w-4" aria-hidden="true" /></button></div>
            </li>
          </ul>
        </div>
      </section>
      </div>
    </Transition>
  </Teleport>
</template>
