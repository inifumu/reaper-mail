import { ref } from "vue";

// Kita buat state ini di luar function agar sifatnya global (singleton) di seluruh komponen
const isVisible = ref(false);
const message = ref("");
const type = ref("success"); // 'success' | 'error'
let timeoutId = null;

export function useToast() {
  const showToast = (msg, toastType = "success") => {
    message.value = msg;
    type.value = toastType;
    isVisible.value = true;

    if (timeoutId) clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      isVisible.value = false;
    }, 3000);
  };

  return { isVisible, message, type, showToast };
}
