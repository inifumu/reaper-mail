<script setup>
import Header from "./components/Header.vue";
import Toast from "./components/Toast.vue";
import ControlBar from "./components/ControlBar.vue";
import InboxList from "./components/InboxList.vue";
</script>

<template>
  <div
    class="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans antialiased flex flex-col transition-colors duration-300"
  >
    <Header />

    <main
      class="flex-grow max-w-5xl mx-auto w-full px-4 py-8 flex flex-col gap-6"
    >
      <ControlBar />
      <InboxList />
    </main>

    <Toast />
  </div>
</template>
