import { icons } from "../core/icons.js";

export function openModal({ title, bodyHtml, footerHtml, onClose }) {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.setAttribute("data-modal", "true");

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal__header">
        <h2 class="modal__title">${title}</h2>
        <button class="modal__close" type="button" aria-label="Close">${icons.x}</button>
      </div>
      <div class="modal__body">
        ${bodyHtml}
      </div>
      ${footerHtml ? `<div class="modal__footer">${footerHtml}</div>` : ""}
    </div>
  `;

  function close() {
    overlay.remove();
    onClose?.();
  }

  overlay.querySelector(".modal__close").addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  document.body.appendChild(overlay);
  return { overlay, close };
}
