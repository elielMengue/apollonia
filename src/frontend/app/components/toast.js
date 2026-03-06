import { icons } from "../core/icons.js";

let container = null;

function getContainer() {
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }
  return container;
}

export function showToast(message, type = "info") {
  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  el.setAttribute("role", "status");
  if (type === "success") el.innerHTML = `${icons.check}<span>${escapeHtml(message)}</span>`;
  else if (type === "error") el.innerHTML = `${icons.x}<span>${escapeHtml(message)}</span>`;
  else el.textContent = message;

  getContainer().appendChild(el);

  const t = setTimeout(() => {
    el.remove();
  }, 4000);
  el.addEventListener("click", () => {
    clearTimeout(t);
    el.remove();
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
