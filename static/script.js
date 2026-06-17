/**
 * BigQuery Release Notes – client-side logic.
 * Fetches notes from the Flask API, renders cards,
 * and opens a compose-tweet modal.
 */
(function () {
  "use strict";

  // ── DOM refs ───────────────────────────────────────
  const refreshBtn     = document.getElementById("refreshBtn");
  const refreshIcon    = document.getElementById("refreshIcon");
  const refreshLabel   = document.getElementById("refreshLabel");
  const exportCsvBtn   = document.getElementById("exportCsvBtn");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon      = document.getElementById("themeIcon");
  const notesList      = document.getElementById("notesList");
  const errorBanner    = document.getElementById("errorBanner");

  // Modal refs
  const modal        = document.getElementById("tweetModal");
  const tweetText    = document.getElementById("tweetText");
  const charCount    = document.getElementById("charCount");
  const modalCancel  = document.getElementById("modalCancel");
  const modalTweet   = document.getElementById("modalTweet");

  // Local state
  let loadedNotes    = [];

  // ── Helpers ────────────────────────────────────────
  function showError(msg) {
    errorBanner.textContent = msg;
    errorBanner.classList.remove("hidden");
  }

  function hideError() {
    errorBanner.classList.add("hidden");
  }

  function formatDate(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString("en-US", {
        year: "numeric", month: "short", day: "numeric",
      });
    } catch {
      return isoStr;
    }
  }

  /** Strip HTML tags and collapse whitespace for tweet text. */
  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return (tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
  }

  // ── Fetch & Render ────────────────────────────────
  async function loadNotes() {
    // Start spinner
    refreshBtn.classList.add("spinning");
    refreshBtn.disabled = true;
    exportCsvBtn.disabled = true;
    refreshLabel.textContent = "Loading…";
    hideError();

    // Skeleton placeholders
    notesList.innerHTML = Array.from({ length: 5 })
      .map(() => '<li class="skeleton"></li>')
      .join("");

    try {
      const res  = await fetch("/api/notes");
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Unknown error");

      loadedNotes = data.notes;
      renderNotes(data.notes);
      exportCsvBtn.disabled = loadedNotes.length === 0;
    } catch (err) {
      loadedNotes = [];
      notesList.innerHTML = "";
      showError("Failed to load release notes: " + err.message);
      exportCsvBtn.disabled = true;
    } finally {
      refreshBtn.classList.remove("spinning");
      refreshBtn.disabled = false;
      refreshLabel.textContent = "Refresh";
    }
  }

  function renderNotes(notes) {
    notesList.innerHTML = "";
    if (!notes.length) {
      notesList.innerHTML = '<li class="note-card" style="text-align:center;color:var(--text-muted)">No release notes found.</li>';
      return;
    }

    notes.forEach((note, idx) => {
      const li = document.createElement("li");
      li.className = "note-card";
      li.style.animationDelay = `${idx * 0.04}s`;

      li.innerHTML = `
        <div class="note-header">
          <a class="note-title" href="${note.link}" target="_blank" rel="noopener">${note.title}</a>
          <span class="note-date">${formatDate(note.updated)}</span>
        </div>
        <div class="note-body">${note.content}</div>
        <div class="note-actions">
          <button class="btn btn-secondary btn-sm copy-btn" data-title="${encodeURIComponent(note.title)}" data-link="${encodeURIComponent(note.link)}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            <span>Copy</span>
          </button>
          <button class="btn btn-tweet btn-sm tweet-btn" data-title="${encodeURIComponent(note.title)}" data-link="${encodeURIComponent(note.link)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            Tweet
          </button>
        </div>
      `;
      notesList.appendChild(li);
    });
  }

  // ── Card actions (Copy & Tweet) ───────────────────
  notesList.addEventListener("click", async (e) => {
    // 1. Tweet button click
    const tweetBtn = e.target.closest(".tweet-btn");
    if (tweetBtn) {
      const title = decodeURIComponent(tweetBtn.dataset.title);
      const link  = decodeURIComponent(tweetBtn.dataset.link);

      const draft = `🚀 BigQuery Update: ${title}\n\nRead more → ${link}\n\n#BigQuery #GoogleCloud`;
      tweetText.value = draft;
      charCount.textContent = draft.length;
      modal.classList.remove("hidden");
      tweetText.focus();
      return;
    }

    // 2. Copy button click
    const copyBtn = e.target.closest(".copy-btn");
    if (copyBtn) {
      const title = decodeURIComponent(copyBtn.dataset.title);
      const link  = decodeURIComponent(copyBtn.dataset.link);
      const shareText = `🚀 BigQuery Update: ${title}\nRead more: ${link}`;

      try {
        await navigator.clipboard.writeText(shareText);
        const label = copyBtn.querySelector("span");
        const origText = label.textContent;
        label.textContent = "Copied!";
        copyBtn.classList.add("btn-copied");
        setTimeout(() => {
          label.textContent = origText;
          copyBtn.classList.remove("btn-copied");
        }, 1500);
      } catch (err) {
        console.error("Failed to copy to clipboard: ", err);
      }
    }
  });

  tweetText.addEventListener("input", () => {
    charCount.textContent = tweetText.value.length;
  });

  modalCancel.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  modalTweet.addEventListener("click", () => {
    const text = tweetText.value;
    if (!text.trim()) return;

    // Open Twitter / X intent in a new tab
    const intentUrl = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text);
    window.open(intentUrl, "_blank", "noopener");
    modal.classList.add("hidden");
  });

  // ── CSV Export ─────────────────────────────────────
  function downloadCSV(notes) {
    if (!notes || !notes.length) return;

    const headers = ["Title", "Link", "Updated", "Content"];
    
    const escapeCsvValue = (val) => {
      if (val === null || val === undefined) return "";
      let formatted = val.toString();
      formatted = formatted.replace(/"/g, '""');
      if (formatted.includes(",") || formatted.includes("\n") || formatted.includes("\r") || formatted.includes('"')) {
        formatted = `"${formatted}"`;
      }
      return formatted;
    };

    const rows = notes.map(note => [
      escapeCsvValue(note.title),
      escapeCsvValue(note.link),
      escapeCsvValue(note.updated),
      escapeCsvValue(stripHtml(note.content))
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `bigquery_release_notes_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // ── Theme toggle logic ──────────────────────────────
  const moonPath = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
  const sunPath  = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="4.22" x2="19.78" y2="5.64"/>`;

  function applyTheme(theme) {
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
      themeIcon.innerHTML = sunPath;
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeIcon.innerHTML = moonPath;
    }
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(currentTheme);
    localStorage.setItem("theme", currentTheme);
  }

  // Restore saved theme on load
  const savedTheme = localStorage.getItem("theme") || "dark";
  applyTheme(savedTheme);

  // ── Events ─────────────────────────────────────────
  refreshBtn.addEventListener("click", loadNotes);
  exportCsvBtn.addEventListener("click", () => {
    downloadCSV(loadedNotes);
  });
  themeToggleBtn.addEventListener("click", toggleTheme);

  // Initial load
  loadNotes();
})();
