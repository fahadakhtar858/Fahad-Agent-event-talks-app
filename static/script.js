/**
 * BigQuery Release Notes – client-side logic.
 * Fetches notes from the Flask API, renders cards,
 * and opens a compose-tweet modal.
 */
(function () {
  "use strict";

  // ── DOM refs ───────────────────────────────────────
  const refreshBtn   = document.getElementById("refreshBtn");
  const refreshIcon  = document.getElementById("refreshIcon");
  const refreshLabel = document.getElementById("refreshLabel");
  const notesList    = document.getElementById("notesList");
  const errorBanner  = document.getElementById("errorBanner");

  // Modal refs
  const modal        = document.getElementById("tweetModal");
  const tweetText    = document.getElementById("tweetText");
  const charCount    = document.getElementById("charCount");
  const modalCancel  = document.getElementById("modalCancel");
  const modalTweet   = document.getElementById("modalTweet");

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

      renderNotes(data.notes);
    } catch (err) {
      notesList.innerHTML = "";
      showError("Failed to load release notes: " + err.message);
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
          <button class="btn btn-tweet btn-sm tweet-btn" data-title="${encodeURIComponent(note.title)}" data-link="${encodeURIComponent(note.link)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            Tweet
          </button>
        </div>
      `;
      notesList.appendChild(li);
    });
  }

  // ── Tweet modal ────────────────────────────────────
  notesList.addEventListener("click", (e) => {
    const btn = e.target.closest(".tweet-btn");
    if (!btn) return;

    const title = decodeURIComponent(btn.dataset.title);
    const link  = decodeURIComponent(btn.dataset.link);

    const draft = `🚀 BigQuery Update: ${title}\n\nRead more → ${link}\n\n#BigQuery #GoogleCloud`;
    tweetText.value = draft;
    charCount.textContent = draft.length;
    modal.classList.remove("hidden");
    tweetText.focus();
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

  // ── Events ─────────────────────────────────────────
  refreshBtn.addEventListener("click", loadNotes);

  // Initial load
  loadNotes();
})();
