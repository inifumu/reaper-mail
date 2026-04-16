const API_BASE = "https://temp-mail.itstachi.workers.dev";

export const mailApi = {
  // Ambil daftar domain yang didukung
  async getDomains() {
    try {
      const res = await fetch(`${API_BASE}/domains`);
      const data = await res.json();
      return data.success && data.result.length > 0
        ? data.result
        : ["reaper.web.id"];
    } catch (e) {
      return ["reaper.web.id"];
    }
  },

  // Generate username acak
  async getRandomUsername() {
    const fallbackWords = {
      prefix: [
        "cyber",
        "neon",
        "mystic",
        "dark",
        "soul",
        "ghost",
        "tech",
        "void",
        "zero",
        "swift",
      ],
      suffix: [
        "reaper",
        "hunter",
        "dev",
        "pulse",
        "shadow",
        "mail",
        "ninja",
        "strike",
        "storm",
        "core",
      ],
    };

    const getFallback = () => {
      const p =
        fallbackWords.prefix[
          Math.floor(Math.random() * fallbackWords.prefix.length)
        ];
      const s =
        fallbackWords.suffix[
          Math.floor(Math.random() * fallbackWords.suffix.length)
        ];
      const n = Math.floor(Math.random() * 90) + 10;
      return `${p}.${s}${n}`;
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);
      const res = await fetch("https://randomuser.me/api/?inc=login", {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        return data.results[0].login.username
          .replace(/[^a-zA-Z0-9.]/g, "")
          .toLowerCase();
      }
      return getFallback();
    } catch (error) {
      return getFallback();
    }
  },

  // Ambil daftar email (bisa di-extend untuk count juga)
  async getEmails(emailAddress, limit = 50, offset = 0) {
    const [listRes, countRes] = await Promise.all([
      fetch(
        `${API_BASE}/emails/${emailAddress}?limit=${limit}&offset=${offset}`,
      ),
      fetch(`${API_BASE}/emails/count/${emailAddress}`),
    ]);

    const listData = await listRes.json();
    let count = 0;

    if (!listRes.ok || !listData.success) {
      throw new Error(listData.error?.message || "Failed to fetch emails");
    }

    if (countRes.ok) {
      const countData = await countRes.json();
      if (countData.success) count = countData.result.count;
    }

    return {
      emails: listData.result || [],
      totalCount:
        count === 0 && (listData.result || []).length > 0
          ? listData.result.length
          : count,
    };
  },

  // Hapus semua email
  async deleteAllEmails(emailAddress) {
    const res = await fetch(`${API_BASE}/emails/${emailAddress}`, {
      method: "DELETE",
    });
    return await res.json();
  },

  // Ambil detail spesifik 1 email
  async getEmailDetail(emailId) {
    const res = await fetch(`${API_BASE}/inbox/${emailId}`);
    return await res.json();
  },

  // Hapus 1 email spesifik
  async deleteSingleEmail(emailId) {
    const res = await fetch(`${API_BASE}/inbox/${emailId}`, {
      method: "DELETE",
    });
    return await res.json();
  },

  // Ambil daftar attachment
  async getAttachments(emailId) {
    const res = await fetch(`${API_BASE}/inbox/${emailId}/attachments`);
    return await res.json();
  },

  // Hapus attachment
  async deleteAttachment(attachmentId) {
    const res = await fetch(`${API_BASE}/attachments/${attachmentId}`, {
      method: "DELETE",
    });
    return await res.json();
  },

  // URL untuk Download Attachment
  getDownloadUrl(attachmentId) {
    return `${API_BASE}/attachments/${attachmentId}`;
  },
};
