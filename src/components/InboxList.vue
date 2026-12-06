<script setup>
import { computed } from "vue";
import { Inbox, LoaderCircle, Paperclip, Trash2 } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";
import { useMail } from "../composables/useMail";
import InlineError from "./InlineError.vue";

const { emails, totalCount, isLoadingEmails, inboxError, fullEmail, isDeletingAll, deletingEmailIds, deleteSingleEmail, deleteAllEmails, openEmail, openAttachments, fetchEmails } = useMail();
const { locale, t } = useI18n();
const hasAttachments = computed(() => emails.value.some((email) => email.has_attachments));
const dateLocale = computed(() => ({ id: "id-ID", en: "en-US", es: "es-ES", zh: "zh-CN", hi: "hi-IN" })[locale.value]);
async function confirmDeleteAll() { if (confirm(t("confirm.deleteAll", { address: fullEmail.value }))) await deleteAllEmails(); }
async function confirmDelete(email) { if (confirm(t("confirm.deleteEmail"))) await deleteSingleEmail(email.id); }
function formatTime(timestamp) { return new Date(timestamp * 1000).toLocaleTimeString(dateLocale.value, { hour: "2-digit", minute: "2-digit" }); }
function formatDate(timestamp) { return new Date(timestamp * 1000).toLocaleDateString(dateLocale.value, { month: "short", day: "numeric" }); }
</script>

<template>
  <section class="flex flex-1 flex-col" aria-labelledby="inbox-heading">
    <div class="mb-4 flex items-center justify-between px-1 md:px-2">
      <div class="flex min-w-0 items-center gap-3"><h2 id="inbox-heading" class="font-medium text-[var(--text-main)]">{{ t('inbox.title') }}</h2><span class="count-badge ui-color-transition shrink-0 rounded-[9999px] border px-3 py-1 font-mono text-xs">{{ t('inbox.messages', { count: totalCount }) }}</span></div>
      <div class="flex items-center gap-1">
        <button v-if="hasAttachments" type="button" class="focus-ring control-hit rounded-md p-2 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white" :title="t('inbox.attachments')" :aria-label="t('inbox.attachments')" @click="openAttachments"><Paperclip class="h-4 w-4" aria-hidden="true" /></button>
        <button v-if="emails.length" type="button" class="danger-icon-button focus-ring control-hit rounded-md p-2 disabled:opacity-50" :disabled="isDeletingAll" :title="t('inbox.deleteAll')" :aria-label="t('inbox.deleteAll')" @click="confirmDeleteAll"><Transition name="icon-swap" mode="out-in"><LoaderCircle v-if="isDeletingAll" key="loading" class="h-4 w-4 animate-spin" aria-hidden="true" /><Trash2 v-else key="trash" class="h-4 w-4" aria-hidden="true" /></Transition></button>
      </div>
    </div>
    <InlineError :error="inboxError" fallback-key="error.inbox" class="mb-4" @retry="fetchEmails" />
    <Transition name="state-fade" mode="out-in">
      <div v-if="isLoadingEmails" key="loading" class="state-panel" role="status"><LoaderCircle class="calm-spinner h-8 w-8 text-indigo-500" aria-hidden="true" /><p>{{ t('inbox.loading') }}</p></div>
      <div v-else-if="emails.length === 0 && !inboxError" key="empty" class="state-panel"><span class="state-icon rounded-full border p-4"><Inbox class="h-8 w-8" aria-hidden="true" /></span><p>{{ t('inbox.empty') }}</p></div>
      <div v-else-if="emails.length" key="list" class="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#15171e]">
        <TransitionGroup name="mail-list" tag="div">
          <div v-for="email in emails" :key="email.id" class="group flex items-stretch border-b border-zinc-200 last:border-b-0 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800/70">
            <button type="button" class="focus-ring min-w-0 flex-1 p-4 text-left" @click="openEmail(email)"><span class="mb-1 flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"><span class="truncate font-medium">{{ email.from_address }}</span><span aria-hidden="true">•</span><span class="font-mono">{{ formatTime(email.received_at) }}</span></span><span class="flex min-w-0 items-center gap-2.5"><span class="truncate font-semibold text-zinc-950 dark:text-zinc-100">{{ email.subject || t('email.noSubject') }}</span><span v-if="email.has_attachments" class="flex shrink-0 items-center gap-1 rounded border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-[10px] text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"><Paperclip class="h-2.5 w-2.5" aria-hidden="true" />{{ email.attachment_count }}</span></span></button>
            <div class="flex w-14 shrink-0 flex-col items-end justify-between p-3 pl-0 text-xs text-zinc-600 dark:text-zinc-400"><span class="hidden md:block">{{ formatDate(email.received_at) }}</span><button type="button" class="danger-icon-button focus-ring control-hit rounded-md p-2 disabled:opacity-50" :disabled="deletingEmailIds.has(email.id)" :title="t('email.delete')" :aria-label="t('email.delete')" @click="confirmDelete(email)"><Transition name="icon-swap" mode="out-in"><LoaderCircle v-if="deletingEmailIds.has(email.id)" key="loading" class="h-4 w-4 animate-spin" aria-hidden="true" /><Trash2 v-else key="trash" class="h-4 w-4" aria-hidden="true" /></Transition></button></div>
          </div>
        </TransitionGroup>
      </div>
    </Transition>
  </section>
</template>
