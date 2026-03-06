import { icons } from "../core/icons.js";

export function openConfirmDialog({
  title = "Confirm",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}) {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.setAttribute("data-confirm-dialog", "true");

  const confirmClass = danger ? "btn btn-danger" : "btn btn-primary";

  overlay.innerHTML = `
    <div class="modal modal--sm">
      <div class="modal__header">
        <h2 class="modal__title">${title}</h2>
        <button class="modal__close" type="button" aria-label="Close">${icons.x}</button>
      </div>
      <div class="modal__body">
        <p class="confirm-dialog__message">${message}</p>
      </div>
      <div class="modal__footer">
        <button type="button" class="btn btn-ghost" data-confirm-cancel>${cancelLabel}</button>
        <button type="button" class="${confirmClass}" data-confirm-ok>${confirmLabel}</button>
      </div>
    </div>
  `;

  function close() {
    overlay.remove();
    onCancel?.();
  }

  overlay.querySelector(".modal__close").addEventListener("click", close);
  overlay.querySelector("[data-confirm-cancel]").addEventListener("click", close);
  overlay.querySelector("[data-confirm-ok]").addEventListener("click", () => {
    overlay.remove();
    onConfirm?.();
  });
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  document.body.appendChild(overlay);
  return { overlay, close };
}
