<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { useMail } from "./composables/useMail";
import AppFooter from "./components/AppFooter.vue";
import AttachmentModal from "./components/AttachmentModal.vue";
import ControlBar from "./components/ControlBar.vue";
import EmailDetail from "./components/EmailDetail.vue";
import Header from "./components/Header.vue";
import InboxList from "./components/InboxList.vue";
import Toast from "./components/Toast.vue";

const { selectedEmail, initialize, stopAutoSync } = useMail();
onMounted(initialize);
onBeforeUnmount(stopAutoSync);
</script>

<template>
  <div class="app-shell flex min-h-screen flex-col">
    <Header />
    <main class="relative mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-x-clip px-4 py-8">
      <Transition name="page" mode="out-in">
        <div v-if="!selectedEmail" key="inbox" class="flex w-full flex-1 flex-col gap-6">
          <ControlBar />
          <InboxList />
        </div>
        <EmailDetail v-else key="detail" />
      </Transition>
    </main>
    <AppFooter />
    <AttachmentModal />
    <Toast />
  </div>
</template>
