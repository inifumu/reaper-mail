import { ref, computed, watch } from "vue";
import { mailApi } from "../api/mail";
import { useToast } from "./useToast";

// State Global
const username = ref("");
const supportedDomains = ref([]);
const selectedDomain = ref("");
const isLoadingRandom = ref(false);

// State khusus Inbox
const emails = ref([]);
const totalCount = ref(0);
const isLoadingEmails = ref(false);
const isBackgroundSyncing = ref(false);

let syncTimer = null; // Penampung timer

export function useMail() {
  const { showToast } = useToast();

  const fullEmail = computed(() => {
    if (!username.value || !selectedDomain.value) return "";
    return `${username.value}@${selectedDomain.value}`;
  });

  const fetchDomains = async () => {
    supportedDomains.value = await mailApi.getDomains();
    if (!selectedDomain.value && supportedDomains.value.length > 0) {
      selectedDomain.value = supportedDomains.value[0];
    }
  };

  const generateRandomUsername = async () => {
    stopAutoSync();
    isLoadingRandom.value = true;
    try {
      username.value = await mailApi.getRandomUsername();
    } catch (e) {
      showToast("Gagal membuat nama acak", "error");
    } finally {
      isLoadingRandom.value = false;
    }
  };

  // --- Fungsi Baru untuk Inbox ---

  const fetchEmails = async () => {
    if (!fullEmail.value) return;

    isLoadingEmails.value = true;
    try {
      const data = await mailApi.getEmails(fullEmail.value);
      emails.value = data.emails;
      totalCount.value = data.totalCount;
      startAutoSync();
    } catch (error) {
      showToast(error.message || "Gagal mengambil email", "error");
      emails.value = [];
      totalCount.value = 0;
    } finally {
      isLoadingEmails.value = false;
    }
  };

  // --- Logika Background Sync (Tanpa mengganggu UI list) ---
  const fetchEmailsBackground = async () => {
    if (!fullEmail.value) return;

    isBackgroundSyncing.value = true;
    try {
      const data = await mailApi.getEmails(fullEmail.value);

      // Hanya update list jika ada email baru (mencegah UI kedip)
      const hasNewEmails =
        data.emails.length !== emails.value.length ||
        (data.emails.length > 0 &&
          emails.value.length > 0 &&
          data.emails[0].id !== emails.value[0].id);

      if (hasNewEmails) {
        emails.value = data.emails;
        totalCount.value = data.totalCount;
      }
    } catch (error) {
      console.warn("Background fetch failed:", error);
    } finally {
      isBackgroundSyncing.value = false;
      // Loop berlanjut
      startAutoSync();
    }
  };

  const startAutoSync = () => {
    stopAutoSync(); // Pastikan tidak ada timer ganda
    // Tunggu 10 detik, lalu jalankan background fetch
    syncTimer = setTimeout(() => {
      fetchEmailsBackground();
    }, 10000);
  };

  const stopAutoSync = () => {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
  };

  // Hentikan sync kalau domain berubah manual
  watch(selectedDomain, () => {
    stopAutoSync();
  });

  const deleteAllEmails = async () => {
    if (!fullEmail.value || emails.value.length === 0) return;

    try {
      await mailApi.deleteAllEmails(fullEmail.value);
      showToast("Semua pesan berhasil dihapus", "success");
      emails.value = [];
      totalCount.value = 0;
    } catch (error) {
      showToast("Gagal menghapus pesan", "error");
    }
  };

  const deleteSingleEmail = async (id) => {
    try {
      await mailApi.deleteSingleEmail(id);
      emails.value = emails.value.filter((e) => e.id !== id);
      totalCount.value = Math.max(0, totalCount.value - 1);
      showToast("Pesan dihapus", "success");
    } catch (error) {
      showToast("Gagal menghapus pesan", "error");
    }
  };

  return {
    username,
    supportedDomains,
    selectedDomain,
    isLoadingRandom,
    fullEmail,
    emails,
    totalCount,
    isLoadingEmails,
    isBackgroundSyncing,
    fetchDomains,
    generateRandomUsername,
    fetchEmails,
    deleteAllEmails,
    deleteSingleEmail,
    stopAutoSync,
  };
}
