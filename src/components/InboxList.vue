<script setup>
import { computed } from "vue";
import { useMail } from "../composables/useMail";
import { Inbox, Paperclip, Trash2, LoaderCircle } from "lucide-vue-next";

const {
  emails,
  totalCount,
  isLoadingEmails,
  fullEmail,
  deleteSingleEmail,
  deleteAllEmails,
} = useMail();

const hasAnyAttachments = computed(() =>
  emails.value.some((e) => e.has_attachments),
);

const confirmDeleteAll = () => {
  if (confirm(`Hapus semua email untuk ${fullEmail.value}?`)) {
    deleteAllEmails();
  }
};

const formatTime = (timestamp) => {
  return new Date(timestamp * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (timestamp) => {
  return new Date(timestamp * 1000).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
};
</script>

<template>
  <div class="flex-grow flex flex-col transition-colors">
    <div class="flex items-center justify-between mb-4 px-1 md:px-2">
      <div class="flex items-center gap-3">
        <h3 class="text-zinc-900 dark:text-zinc-100 font-medium">Inbox</h3>
        <span
          class="text-xs font-mono bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-1 rounded-full text-zinc-500 dark:text-zinc-400 shadow-inner"
        >
          {{ totalCount }} messages
        </span>
      </div>

      <div class="flex items-center gap-1">
        <button
          v-if="hasAnyAttachments"
          class="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
          title="View All Attachments"
        >
          <Paperclip class="w-4 h-4" />
        </button>
        <button
          v-if="emails.length > 0"
          @click="confirmDeleteAll"
          class="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
          title="Delete All Messages"
        >
          <Trash2 class="w-4 h-4" />
        </button>
      </div>
    </div>

    <div
      v-if="isLoadingEmails"
      class="py-16 flex flex-col items-center justify-center gap-4 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 transition-colors"
    >
      <div class="p-2">
        <LoaderCircle class="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
      <p class="text-sm text-zinc-500 animate-pulse">Syncing inbox...</p>
    </div>

    <div
      v-else-if="emails.length === 0"
      class="py-16 flex flex-col items-center justify-center gap-4 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 transition-colors"
    >
      <div
        class="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-full border border-zinc-200 dark:border-zinc-800 mb-2 text-zinc-400 dark:text-zinc-500"
      >
        <Inbox class="w-8 h-8" />
      </div>
      <p class="text-sm text-zinc-500">
        Tidak ada email. Klik Sync untuk menyegarkan.
      </p>
    </div>

    <div
      v-else
      class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden transition-colors"
    >
      <TransitionGroup
        name="list"
        tag="div"
        class="divide-y divide-zinc-200 dark:divide-zinc-800 relative"
      >
        <div
          v-for="email in emails"
          :key="email.id"
          class="group p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors duration-200 cursor-pointer flex justify-between items-start gap-4"
        >
          <div class="flex-grow min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <span
                class="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate"
                >{{ email.from_address }}</span
              >
              <span class="text-zinc-300 dark:text-zinc-700 text-[10px]"
                >•</span
              >
              <span
                class="text-xs text-zinc-500 dark:text-zinc-400 font-mono"
                >{{ formatTime(email.received_at) }}</span
              >
            </div>

            <div class="flex items-center gap-2.5 mt-0.5">
              <h4
                class="text-base font-semibold text-zinc-900 dark:text-zinc-100 truncate"
              >
                {{ email.subject || "(No Subject)" }}
              </h4>

              <span
                v-if="email.has_attachments"
                class="bg-indigo-500/10 text-indigo-500 text-[10px] px-2 py-0.5 rounded border border-indigo-500/20 flex items-center gap-1 shrink-0"
              >
                <Paperclip class="w-2.5 h-2.5" />
                {{ email.attachment_count }}
              </span>
            </div>
          </div>

          <div
            class="flex flex-col items-end justify-between self-stretch text-xs text-zinc-500 whitespace-nowrap"
          >
            <span class="hidden md:block">{{
              formatDate(email.received_at)
            }}</span>
            <button
              @click.stop="deleteSingleEmail(email.id)"
              class="text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity mt-auto p-1"
              title="Delete Email"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
/* 1. Tambahkan .list-move di sini agar Vue tahu dia harus menganimasikan pergeseran posisi */
.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.list-enter-from {
  opacity: 0;
  transform: translateY(15px);
}

/* 2. Item yang dihapus perlahan ngilang dan geser */
.list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

/* 3. Cabut dari flow, tapi pastikan lebarnya penuh biar ga mengkerut */
.list-leave-active {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 0;
}
</style>
