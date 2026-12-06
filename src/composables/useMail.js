import { computed, ref, watch } from "vue";
import { mailApi } from "../api/mail";
import { mailboxPath, parseMailboxPath } from "../utils/mailboxPath";
import { createRequestGate, shouldAutoSync } from "./mailState";
import { useI18n } from "./useI18n";
import { useToast } from "./useToast";

function readStorage(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The app remains usable when persistent storage is blocked.
  }
}

const username = ref(readStorage("reaper_username"));
const supportedDomains = ref([]);
const selectedDomain = ref(readStorage("reaper_domain"));
const isLoadingRandom = ref(false);
const emails = ref([]);
const totalCount = ref(0);
const isLoadingEmails = ref(false);
const isBackgroundSyncing = ref(false);
const inboxError = ref(null);
const selectedEmail = ref(null);
const isLoadingSingle = ref(false);
const detailError = ref(null);
const isDeletingAll = ref(false);
const deletingEmailIds = ref(new Set());
const isAttachmentModalOpen = ref(false);
const allAttachments = ref([]);
const isLoadingAttachments = ref(false);
const attachmentError = ref(null);
const deletingAttachmentIds = ref(new Set());

const inboxGate = createRequestGate();
const detailGate = createRequestGate();
const attachmentGate = createRequestGate();
let syncTimer = null;
let initialized = false;
let initializing = null;
let identityReady = false;

const fullEmail = computed(() => {
  const user = username.value.trim();
  return user && selectedDomain.value ? `${user}@${selectedDomain.value}` : "";
});

function replaceSet(source, value, add) {
  const next = new Set(source.value);
  add ? next.add(value) : next.delete(value);
  source.value = next;
}

function stopAutoSync() {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = null;
}

function invalidateRequests() {
  inboxGate.invalidate();
  detailGate.invalidate();
  attachmentGate.invalidate();
}

function clearMailboxData() {
  stopAutoSync();
  invalidateRequests();
  emails.value = [];
  totalCount.value = 0;
  inboxError.value = null;
  selectedEmail.value = null;
  detailError.value = null;
  isAttachmentModalOpen.value = false;
  allAttachments.value = [];
  attachmentError.value = null;
  isLoadingEmails.value = false;
  isBackgroundSyncing.value = false;
  isLoadingSingle.value = false;
  isLoadingAttachments.value = false;
}

watch([username, selectedDomain], ([user, domain], [oldUser, oldDomain]) => {
  writeStorage("reaper_username", user);
  writeStorage("reaper_domain", domain);
  if (identityReady && (user !== oldUser || domain !== oldDomain)) clearMailboxData();
});

function scheduleAutoSync() {
  stopAutoSync();
  if (!shouldAutoSync({
    address: fullEmail.value,
    detailOpen: Boolean(selectedEmail.value),
    modalOpen: isAttachmentModalOpen.value,
  })) return;
  syncTimer = setTimeout(fetchEmailsBackground, 10000);
}

function setHistory(address, replace = false) {
  if (typeof history === "undefined") return;
  const method = replace ? "replaceState" : "pushState";
  history[method]({}, "", address ? mailboxPath(address) : "/");
}

async function fetchDomains() {
  supportedDomains.value = await mailApi.getDomains();
  if (!supportedDomains.value.includes(selectedDomain.value)) {
    selectedDomain.value = supportedDomains.value[0] || "";
  }
}

async function generateRandomUsername() {
  stopAutoSync();
  isLoadingRandom.value = true;
  const { showToast } = useToast();
  const { t } = useI18n();
  try {
    username.value = await mailApi.getRandomUsername();
  } catch {
    showToast(t("toast.randomFailed"), "error");
  } finally {
    isLoadingRandom.value = false;
  }
}

async function fetchEmails({ updateHistory = true, background = false } = {}) {
  const address = fullEmail.value;
  if (!address) return;
  const token = inboxGate.next();
  background ? (isBackgroundSyncing.value = true) : (isLoadingEmails.value = true);
  if (!background) inboxError.value = null;
  try {
    const data = await mailApi.getEmails(address);
    if (!inboxGate.isCurrent(token) || address !== fullEmail.value) return;
    emails.value = data.emails;
    totalCount.value = data.totalCount;
    if (updateHistory && !background) setHistory(address);
  } catch (error) {
    if (!inboxGate.isCurrent(token)) return;
    if (!background) {
      inboxError.value = error;
      emails.value = [];
      totalCount.value = 0;
    }
  } finally {
    if (inboxGate.isCurrent(token)) {
      isLoadingEmails.value = false;
      isBackgroundSyncing.value = false;
      scheduleAutoSync();
    }
  }
}

async function fetchEmailsBackground() {
  await fetchEmails({ updateHistory: false, background: true });
}

async function openEmail(emailMeta) {
  stopAutoSync();
  const token = detailGate.next();
  selectedEmail.value = { ...emailMeta, attachments: [] };
  isLoadingSingle.value = true;
  detailError.value = null;
  try {
    const fullData = await mailApi.getEmailDetail(emailMeta.id);
    let attachments = [];
    if (fullData.has_attachments || emailMeta.has_attachments) {
      attachments = await mailApi.getAttachments(emailMeta.id);
    }
    if (!detailGate.isCurrent(token) || selectedEmail.value?.id !== emailMeta.id) return;
    selectedEmail.value = {
      ...emailMeta,
      ...fullData,
      html: fullData.html_content || "",
      text: fullData.text_content || "",
      attachments,
    };
  } catch (error) {
    if (detailGate.isCurrent(token)) detailError.value = error;
  } finally {
    if (detailGate.isCurrent(token)) isLoadingSingle.value = false;
  }
}

function closeEmail() {
  detailGate.invalidate();
  selectedEmail.value = null;
  detailError.value = null;
  scheduleAutoSync();
}

async function deleteSingleEmail(id) {
  const { showToast } = useToast();
  const { t } = useI18n();
  replaceSet(deletingEmailIds, id, true);
  try {
    await mailApi.deleteSingleEmail(id);
    emails.value = emails.value.filter((email) => email.id !== id);
    totalCount.value = Math.max(0, totalCount.value - 1);
    if (selectedEmail.value?.id === id) closeEmail();
    showToast(t("toast.deleted"), "success");
    return true;
  } catch {
    showToast(t("error.delete"), "error");
    return false;
  } finally {
    replaceSet(deletingEmailIds, id, false);
  }
}

async function deleteAllEmails() {
  if (!fullEmail.value) return false;
  const { showToast } = useToast();
  const { t } = useI18n();
  isDeletingAll.value = true;
  try {
    await mailApi.deleteAllEmails(fullEmail.value);
    emails.value = [];
    totalCount.value = 0;
    closeEmail();
    showToast(t("toast.deletedAll"), "success");
    return true;
  } catch {
    showToast(t("error.delete"), "error");
    return false;
  } finally {
    isDeletingAll.value = false;
  }
}

async function openAttachments() {
  if (!fullEmail.value) return;
  stopAutoSync();
  isAttachmentModalOpen.value = true;
  isLoadingAttachments.value = true;
  attachmentError.value = null;
  const token = attachmentGate.next();
  try {
    const result = await mailApi.getAllAttachments(fullEmail.value);
    if (attachmentGate.isCurrent(token)) allAttachments.value = result;
  } catch (error) {
    if (attachmentGate.isCurrent(token)) attachmentError.value = error;
  } finally {
    if (attachmentGate.isCurrent(token)) isLoadingAttachments.value = false;
  }
}

function closeAttachments() {
  attachmentGate.invalidate();
  isAttachmentModalOpen.value = false;
  scheduleAutoSync();
}

async function deleteAttachment(attachment) {
  const { showToast } = useToast();
  const { t } = useI18n();
  replaceSet(deletingAttachmentIds, attachment.id, true);
  try {
    await mailApi.deleteAttachment(attachment.id);
    allAttachments.value = allAttachments.value.filter(({ id }) => id !== attachment.id);
    if (selectedEmail.value) {
      selectedEmail.value.attachments = selectedEmail.value.attachments.filter(({ id }) => id !== attachment.id);
      selectedEmail.value.attachment_count = selectedEmail.value.attachments.length;
      selectedEmail.value.has_attachments = selectedEmail.value.attachments.length > 0;
    }
    emails.value = emails.value.map((email) =>
      email.id === attachment.email_id
        ? { ...email, attachment_count: Math.max(0, email.attachment_count - 1), has_attachments: email.attachment_count > 1 }
        : email,
    );
    showToast(t("toast.attachmentDeleted"), "success");
    return true;
  } catch {
    showToast(t("error.delete"), "error");
    return false;
  } finally {
    replaceSet(deletingAttachmentIds, attachment.id, false);
  }
}

async function applyPath(pathname, replace = false) {
  const parsed = parseMailboxPath(pathname);
  if (!parsed) return false;
  if (!supportedDomains.value.includes(parsed.domain)) return false;
  username.value = parsed.username;
  selectedDomain.value = parsed.domain;
  await fetchEmails({ updateHistory: false });
  if (replace) setHistory(parsed.address, true);
  return true;
}

async function initialize() {
  if (initialized) return;
  if (initializing) return initializing;
  initializing = (async () => {
    await fetchDomains();
    const loadedFromPath = typeof location !== "undefined" && (await applyPath(location.pathname));
    if (!loadedFromPath && !username.value) await generateRandomUsername();
    identityReady = true;
    if (!loadedFromPath && fullEmail.value && readStorage("reaper_username")) {
      await fetchEmails({ updateHistory: false });
    }
    if (typeof window !== "undefined") {
      window.addEventListener("popstate", () => applyPath(location.pathname));
    }
    initialized = true;
  })();
  return initializing;
}

export function useMail() {
  return {
    username, supportedDomains, selectedDomain, isLoadingRandom, fullEmail,
    emails, totalCount, isLoadingEmails, isBackgroundSyncing, inboxError,
    selectedEmail, isLoadingSingle, detailError, isDeletingAll, deletingEmailIds,
    isAttachmentModalOpen, allAttachments, isLoadingAttachments, attachmentError,
    deletingAttachmentIds, initialize, fetchDomains, generateRandomUsername, fetchEmails,
    openEmail, closeEmail, deleteSingleEmail, deleteAllEmails, openAttachments,
    closeAttachments, deleteAttachment, stopAutoSync,
    getDownloadUrl: mailApi.getDownloadUrl,
  };
}
