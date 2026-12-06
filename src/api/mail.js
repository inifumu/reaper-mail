export const API_BASE = "https://temp-mail.itstachi.workers.dev";
const FALLBACK_DOMAINS = ["raverse.web.id", "nurulhudagajahan.web.id"];

export class MailApiError extends Error {
  constructor({ message, name = "MailApiError", status = 0, note = null }) {
    super(message);
    this.name = name;
    this.status = status;
    this.note = note;
    this.supportedDomains = note?.supported_domains || [];
  }
}

export async function requestJson(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (cause) {
    throw new MailApiError({ message: cause.message || "Network request failed" });
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new MailApiError({
      message: "The server returned an invalid response",
      status: response.status,
    });
  }

  if (!response.ok || data.success === false) {
    throw new MailApiError({
      message: data.error?.message || `Request failed with status ${response.status}`,
      name: data.error?.name || "MailApiError",
      status: response.status,
      note: data.note || null,
    });
  }
  return data.result;
}

function randomFallback() {
  const prefixes = ["cyber", "neon", "mystic", "dark", "soul", "ghost", "tech", "void", "zero", "swift"];
  const suffixes = ["reaper", "hunter", "dev", "pulse", "shadow", "mail", "ninja", "strike", "storm", "core"];
  return `${prefixes[Math.floor(Math.random() * prefixes.length)]}.${suffixes[Math.floor(Math.random() * suffixes.length)]}${Math.floor(Math.random() * 90) + 10}`;
}

export const mailApi = {
  async getDomains() {
    try {
      const result = await requestJson(`${API_BASE}/domains`);
      return result.length > 0 ? result : FALLBACK_DOMAINS;
    } catch {
      return FALLBACK_DOMAINS;
    }
  },

  async getRandomUsername() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);
      const response = await fetch("https://randomuser.me/api/?inc=login", {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) return randomFallback();
      const data = await response.json();
      return data.results[0].login.username
        .replace(/[^a-zA-Z0-9.]/g, "")
        .toLowerCase();
    } catch {
      return randomFallback();
    }
  },

  async getEmails(emailAddress, limit = 50, offset = 0) {
    const encoded = encodeURIComponent(emailAddress);
    const [emails, countResult] = await Promise.all([
      requestJson(`${API_BASE}/emails/${encoded}?limit=${limit}&offset=${offset}`),
      requestJson(`${API_BASE}/emails/count/${encoded}`).catch(() => ({ count: 0 })),
    ]);
    return {
      emails,
      totalCount: countResult.count === 0 && emails.length > 0 ? emails.length : countResult.count,
    };
  },

  deleteAllEmails(emailAddress) {
    return requestJson(`${API_BASE}/emails/${encodeURIComponent(emailAddress)}`, { method: "DELETE" });
  },
  getEmailDetail(emailId) {
    return requestJson(`${API_BASE}/inbox/${encodeURIComponent(emailId)}`);
  },
  deleteSingleEmail(emailId) {
    return requestJson(`${API_BASE}/inbox/${encodeURIComponent(emailId)}`, { method: "DELETE" });
  },
  getAttachments(emailId) {
    return requestJson(`${API_BASE}/inbox/${encodeURIComponent(emailId)}/attachments`);
  },
  getAllAttachments(emailAddress, limit = 50, offset = 0) {
    return requestJson(`${API_BASE}/emails/${encodeURIComponent(emailAddress)}/attachments?limit=${limit}&offset=${offset}`);
  },
  deleteAttachment(attachmentId) {
    return requestJson(`${API_BASE}/attachments/${encodeURIComponent(attachmentId)}`, { method: "DELETE" });
  },
  getDownloadUrl(attachmentId) {
    return `${API_BASE}/attachments/${encodeURIComponent(attachmentId)}`;
  },
};
