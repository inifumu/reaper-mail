<script setup>
import { ref, onMounted, computed } from "vue";
import { useMail } from "../composables/useMail";
import { useToast } from "../composables/useToast";
import {
  Dices,
  AtSign,
  ChevronDown,
  Copy,
  Check,
  RefreshCw,
  LoaderCircle,
} from "lucide-vue-next";

const {
  username,
  supportedDomains,
  selectedDomain,
  isLoadingRandom,
  fetchDomains,
  generateRandomUsername,
} = useMail();
const { showToast } = useToast();

const isDropdownOpen = ref(false);
const isCopied = ref(false);

const fullEmail = computed(() => {
  if (!username.value || !selectedDomain.value) return "";
  return `${username.value}@${selectedDomain.value}`;
});

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
};

const selectDomain = (domain) => {
  selectedDomain.value = domain;
  isDropdownOpen.value = false;
};

const handleCopy = async () => {
  if (!fullEmail.value) {
    showToast("Email belum lengkap", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(fullEmail.value);
    isCopied.value = true;
    showToast("Alamat email disalin!", "success");
    setTimeout(() => {
      isCopied.value = false;
    }, 3000);
  } catch (err) {
    showToast("Gagal menyalin email", "error");
  }
};

const handleSync = () => {
  if (!fullEmail.value) {
    showToast("Isi username terlebih dahulu", "error");
    return;
  }
  showToast("Fitur Sync akan segera disambungkan", "success");
};

onMounted(async () => {
  await fetchDomains();
  if (!username.value) {
    await generateRandomUsername();
  }
});
</script>

<template>
  <div
    class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 md:p-6 transition-colors relative z-0"
  >
    <h2 class="text-zinc-900 dark:text-zinc-100 font-medium mb-4">
      Check Inbox
    </h2>

    <div class="flex flex-col md:flex-row items-stretch gap-3">
      <div
        class="flex-grow flex items-stretch bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus-within:border-indigo-500 transition-all duration-300 relative group min-w-0"
      >
        <button
          @click="generateRandomUsername"
          type="button"
          class="px-4 py-2.5 text-zinc-500 hover:text-indigo-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 rounded-l-lg transition-colors flex items-center justify-center shrink-0 group/dice"
          title="Generate Random Email"
        >
          <LoaderCircle
            v-if="isLoadingRandom"
            class="w-4 h-4 animate-spin text-indigo-500"
          />
          <Dices
            v-else
            class="w-4 h-4 transition-transform group-hover/dice:rotate-180 duration-300"
          />
        </button>

        <input
          v-model="username"
          type="text"
          placeholder="username"
          class="flex-grow bg-transparent text-zinc-900 dark:text-zinc-100 text-sm outline-none px-3 py-2.5 min-w-[100px] transition-colors"
          required
        />

        <div
          class="relative border-l border-zinc-200 dark:border-zinc-800 flex min-w-[120px] sm:min-w-[150px] max-w-[45%] shrink-0"
        >
          <AtSign
            class="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none z-10"
          />

          <button
            @click="toggleDropdown"
            type="button"
            class="w-full pl-8 sm:pl-9 pr-2.5 sm:pr-4 py-2.5 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-r-lg text-sm flex items-center justify-between gap-1.5 sm:gap-3 transition-colors min-w-0 overflow-hidden"
          >
            <span class="font-medium tracking-wide truncate flex-1 text-left">{{
              selectedDomain || "loading..."
            }}</span>
            <ChevronDown
              class="w-4 h-4 text-zinc-500 transition-transform duration-300"
              :class="{ 'rotate-180': isDropdownOpen }"
            />
          </button>

          <div
            v-if="isDropdownOpen"
            class="animate-dropdown absolute top-[calc(100%+8px)] right-0 w-full min-w-[200px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl z-20 flex flex-col py-1 overflow-hidden origin-top-right"
          >
            <button
              v-for="domain in supportedDomains"
              :key="domain"
              @click="selectDomain(domain)"
              type="button"
              class="w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-zinc-800"
              :class="
                selectedDomain === domain
                  ? 'text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-500 dark:text-zinc-400'
              "
            >
              <span>{{ domain }}</span>
              <Check
                v-if="selectedDomain === domain"
                class="w-4 h-4 text-indigo-500"
              />
            </button>
          </div>
        </div>

        <div
          v-if="isDropdownOpen"
          @click="isDropdownOpen = false"
          class="fixed inset-0 z-10"
        ></div>
      </div>

      <div class="flex items-stretch gap-3 shrink-0">
        <button
          @click="handleCopy"
          type="button"
          class="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 hover:text-indigo-500 hover:border-indigo-500/50 rounded-lg text-sm px-4 py-2.5 transition-all active:scale-[0.96] flex items-center justify-center group/copy"
          title="Copy Email Address"
        >
          <Check
            v-if="isCopied"
            class="w-4 h-4 text-green-500 transition-transform scale-110"
          />
          <Copy
            v-else
            class="w-4 h-4 group-hover/copy:scale-110 transition-transform"
          />
        </button>

        <button
          @click="handleSync"
          type="button"
          class="flex-grow md:flex-grow-0 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 font-semibold rounded-lg text-sm px-6 py-2.5 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-center gap-2 whitespace-nowrap shadow-sm hover:shadow-md active:shadow-none"
        >
          <RefreshCw class="w-4 h-4" /> Sync
        </button>
      </div>
    </div>
  </div>
</template>
