<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { AtSign, Check, ChevronDown, Copy, Dices, LoaderCircle, RefreshCw } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";
import { useMail } from "../composables/useMail";
import { useToast } from "../composables/useToast";

const { username, supportedDomains, selectedDomain, isLoadingRandom, fullEmail, isLoadingEmails, isBackgroundSyncing, generateRandomUsername, fetchEmails } = useMail();
const { showToast } = useToast();
const { t } = useI18n();
const isDropdownOpen = ref(false);
const isCopied = ref(false);
const domainRoot = ref(null);
const isSyncing = computed(() => isLoadingEmails.value || isBackgroundSyncing.value);
function closeOnEscape(event) { if (event.key === "Escape") isDropdownOpen.value = false; }
function closeOnOutsidePointer(event) {
  if (isDropdownOpen.value && !domainRoot.value?.contains(event.target)) isDropdownOpen.value = false;
}
onMounted(() => {
  window.addEventListener("keydown", closeOnEscape);
  document.addEventListener("pointerdown", closeOnOutsidePointer);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", closeOnEscape);
  document.removeEventListener("pointerdown", closeOnOutsidePointer);
});
function selectDomain(domain) { selectedDomain.value = domain; isDropdownOpen.value = false; }
async function copyAddress() {
  if (!fullEmail.value) return showToast(t("toast.incomplete"), "error");
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(fullEmail.value);
    else {
      const area = document.createElement("textarea"); area.value = fullEmail.value; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select(); document.execCommand("copy"); area.remove();
    }
    isCopied.value = true; showToast(t("toast.copied"), "success"); setTimeout(() => (isCopied.value = false), 3000);
  } catch { showToast(t("toast.copyFailed"), "error"); }
}
function sync() { if (!fullEmail.value) return showToast(t("toast.incomplete"), "error"); fetchEmails(); }
</script>

<template>
  <section class="mailbox-panel ui-color-transition rounded-xl border p-4 md:p-6" aria-labelledby="mailbox-heading">
    <h2 id="mailbox-heading" class="mb-4 font-medium text-[var(--text-main)]">{{ t('mailbox.title') }}</h2>
    <div class="flex flex-col items-stretch gap-3 md:flex-row">
      <div class="mailbox-field flex min-w-0 flex-1 items-stretch rounded-lg border">
        <button type="button" class="mailbox-divider focus-ring control-hit shrink-0 rounded-l-lg border-r px-4 text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--bg-card)] hover:text-[var(--brand)]" :title="t('mailbox.random')" :aria-label="t('mailbox.random')" @click="generateRandomUsername">
          <LoaderCircle v-if="isLoadingRandom" class="h-4 w-4 animate-spin" aria-hidden="true" /><Dices v-else class="h-4 w-4 transition-transform duration-300 hover:rotate-180" aria-hidden="true" />
        </button>
        <label class="sr-only" for="username">{{ t('mailbox.username') }}</label>
        <input id="username" v-model="username" type="text" autocomplete="off" spellcheck="false" :placeholder="t('mailbox.username')" class="mailbox-username ui-color-transition min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-[var(--text-main)] outline-none" />
        <div ref="domainRoot" class="mailbox-divider relative flex min-w-[120px] max-w-[45%] shrink-0 border-l sm:min-w-[150px]">
          <AtSign class="pointer-events-none absolute left-2.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)] sm:left-3" aria-hidden="true" />
          <button type="button" class="ui-color-transition focus-ring control-hit flex w-full min-w-0 items-center justify-between gap-1.5 overflow-hidden rounded-r-lg py-2.5 pl-8 pr-2.5 text-sm text-[var(--text-main)] hover:bg-[var(--bg-card)] sm:gap-3 sm:pl-9 sm:pr-4" :aria-label="t('mailbox.domain')" :aria-expanded="isDropdownOpen" @click="isDropdownOpen = !isDropdownOpen">
            <span class="truncate font-medium tracking-wide">{{ selectedDomain || t('mailbox.loadingDomain') }}</span><ChevronDown class="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-300" :class="{ 'rotate-180': isDropdownOpen }" aria-hidden="true" />
          </button>
          <div v-if="isDropdownOpen" class="dropdown-surface absolute right-0 top-[calc(100%+8px)] z-40 w-[min(17rem,calc(100vw-2rem))] overflow-hidden rounded-lg border py-1 shadow-2xl">
            <button v-for="domain in supportedDomains" :key="domain" type="button" class="focus-ring flex min-h-10 w-full items-center gap-4 px-4 text-left text-sm text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--hover-bg)] hover:text-[var(--text-main)]" @click="selectDomain(domain)"><span class="min-w-0 flex-1 truncate">{{ domain }}</span><Check v-if="selectedDomain === domain" class="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" /></button>
          </div>
        </div>
      </div>
      <div class="relative z-10 flex items-stretch gap-3 md:shrink-0">
        <button type="button" class="secondary-control focus-ring control-hit rounded-lg border px-4" :title="t('mailbox.copy')" :aria-label="t('mailbox.copy')" @click="copyAddress"><Transition name="icon-swap" mode="out-in"><Check v-if="isCopied" key="copied" class="h-4 w-4 text-green-600" aria-hidden="true" /><Copy v-else key="copy" class="h-4 w-4" aria-hidden="true" /></Transition></button>
        <button type="button" class="sync-control focus-ring control-hit flex flex-1 items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 md:flex-none" :disabled="isLoadingEmails" @click="sync"><RefreshCw class="h-4 w-4" :class="{ 'animate-spin': isSyncing }" aria-hidden="true" />{{ t('mailbox.sync') }}</button>
      </div>
    </div>
  </section>
</template>
