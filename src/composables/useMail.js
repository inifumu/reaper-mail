import { ref } from "vue";
import { mailApi } from "../api/mail";
import { useToast } from "./useToast";

// State dibuat global di luar function agar data tidak reset saat pindah komponen
const username = ref("");
const supportedDomains = ref([]);
const selectedDomain = ref("");
const isLoadingRandom = ref(false);

export function useMail() {
  const { showToast } = useToast();

  const fetchDomains = async () => {
    supportedDomains.value = await mailApi.getDomains();
    if (!selectedDomain.value && supportedDomains.value.length > 0) {
      selectedDomain.value = supportedDomains.value[0];
    }
  };

  const generateRandomUsername = async () => {
    isLoadingRandom.value = true;
    try {
      username.value = await mailApi.getRandomUsername();
    } catch (e) {
      showToast("Gagal membuat nama acak", "error");
    } finally {
      isLoadingRandom.value = false;
    }
  };

  // Nanti kita akan tambahkan fungsi fetchEmails() di sini

  return {
    username,
    supportedDomains,
    selectedDomain,
    isLoadingRandom,
    fetchDomains,
    generateRandomUsername,
  };
}
