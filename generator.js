(function () {
  "use strict";

  const STORAGE_KEY = "ultah_guest_links_v1";
  const cfg = window.INVITATION_CONFIG || {};

  const form = document.getElementById("generator-form");
  const baseUrlInput = document.getElementById("base-url-input");
  const bulkInput = document.getElementById("bulk-input");
  const guestListEl = document.getElementById("guest-list");
  const guestTotalEl = document.getElementById("guest-total");
  const clearAllBtn = document.getElementById("clear-all-btn");

  // Default base URL mengarah ke index.html di folder yang sama
  function getDefaultBaseUrl() {
    const url = new URL("index.html", window.location.href);
    return url.origin + url.pathname;
  }

  if (baseUrlInput && !baseUrlInput.value) {
    baseUrlInput.value = getDefaultBaseUrl();
  }

  function normalizePhone(rawPhone) {
    const digits = String(rawPhone || "").replace(/[^0-9]/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) {
      return "62" + digits.slice(1);
    }
    return digits;
  }

  function loadGuests() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveGuests(guests) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
    } catch (_) {
      // Abaikan jika storage penuh/diblokir
    }
  }

  function buildInviteLink(baseUrl, guestName) {
    const cleanBase = (baseUrl || getDefaultBaseUrl()).trim();
    const separator = cleanBase.includes("?") ? "&" : "?";
    return cleanBase + separator + "to=" + encodeURIComponent(guestName);
  }

  function buildWaShareUrl(phone, guestName, inviteLink) {
    const template =
      cfg.organizerShareTemplate ||
      "Halo {nama}! Kami mengundang keluarga untuk hadir di acara ulang tahun ke-6 {anak}. Buka undangan digitalnya di sini ya: {link}";
    const message = template
      .replace("{nama}", guestName)
      .replace("{anak}", cfg.childNickname || "Raka")
      .replace("{link}", inviteLink);

    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }

  function renderGuests() {
    if (!guestListEl || !guestTotalEl) return;
    const guests = loadGuests();
    const baseUrl = baseUrlInput ? baseUrlInput.value : getDefaultBaseUrl();

    guestTotalEl.textContent = String(guests.length);
    guestListEl.innerHTML = "";

    if (guests.length === 0) {
      const empty = document.createElement("p");
      empty.className = "section-desc";
      empty.textContent = "Belum ada tamu. Tempel daftar Nama, Nomor di atas lalu tekan Buat Daftar Link.";
      guestListEl.appendChild(empty);
      return;
    }

    guests.forEach(function (guest, index) {
      const inviteLink = buildInviteLink(baseUrl, guest.name);

      const row = document.createElement("article");
      row.className = "guest-row";

      const top = document.createElement("div");
      top.className = "guest-row__top";

      const info = document.createElement("div");
      const nameEl = document.createElement("h3");
      nameEl.className = "guest-row__name";
      nameEl.textContent = guest.name;

      const phoneEl = document.createElement("span");
      phoneEl.className = "guest-row__phone";
      phoneEl.textContent = guest.phone ? "+" + guest.phone : "Tanpa nomor WA";

      info.appendChild(nameEl);
      info.appendChild(phoneEl);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn--danger btn--sm";
      delBtn.textContent = "Hapus";
      delBtn.setAttribute("aria-label", "Hapus " + guest.name);
      delBtn.addEventListener("click", function () {
        const current = loadGuests();
        current.splice(index, 1);
        saveGuests(current);
        renderGuests();
      });

      top.appendChild(info);
      top.appendChild(delBtn);

      const linkBox = document.createElement("div");
      linkBox.className = "guest-row__link";
      linkBox.textContent = inviteLink;

      const actions = document.createElement("div");
      actions.className = "guest-row__actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn--ghost btn--sm";
      copyBtn.textContent = "Salin Link";
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(inviteLink).then(function () {
            copyBtn.textContent = "Tersalin!";
            setTimeout(function () {
              copyBtn.textContent = "Salin Link";
            }, 1500);
          });
        }
      });

      actions.appendChild(copyBtn);

      if (guest.phone) {
        const waBtn = document.createElement("a");
        waBtn.className = "btn btn--mint btn--sm";
        waBtn.href = buildWaShareUrl(guest.phone, guest.name, inviteLink);
        waBtn.target = "_blank";
        waBtn.rel = "noopener noreferrer";
        waBtn.textContent = "Kirim WA";
        actions.appendChild(waBtn);
      }

      row.appendChild(top);
      row.appendChild(linkBox);
      row.appendChild(actions);
      guestListEl.appendChild(row);
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const text = bulkInput ? bulkInput.value : "";
      const lines = text.split(/\r?\n/);
      const existing = loadGuests();

      lines.forEach(function (line) {
        const trimmed = line.trim();
        if (!trimmed) return;
        const commaIdx = trimmed.lastIndexOf(",");
        let name = trimmed;
        let phone = "";

        if (commaIdx !== -1) {
          name = trimmed.slice(0, commaIdx).trim();
          phone = normalizePhone(trimmed.slice(commaIdx + 1));
        }

        if (name) {
          existing.push({ name: name, phone: phone });
        }
      });

      saveGuests(existing);
      if (bulkInput) bulkInput.value = "";
      renderGuests();
    });
  }

  if (baseUrlInput) {
    baseUrlInput.addEventListener("input", renderGuests);
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", function () {
      saveGuests([]);
      renderGuests();
    });
  }

  renderGuests();
})();
