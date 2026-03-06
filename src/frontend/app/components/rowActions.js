import { icons } from "../core/icons.js";

const OPEN_CLASS = "open";

export function renderRowActionsDropdown(actions) {
  const editLabel = actions.editLabel || "Edit";
  const deleteLabel = actions.deleteLabel || "Delete";
  return `
    <div class="row-actions">
      <button class="row-menu-btn" type="button" aria-haspopup="true" aria-expanded="false">
        ${icons.moreH}
      </button>
      <div class="dropdown row-dropdown" role="menu" hidden>
        <div class="dropdown-item" data-action="edit">
          ${icons.edit}
          <span>${editLabel}</span>
        </div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item danger" data-action="delete">
          ${icons.trash}
          <span>${deleteLabel}</span>
        </div>
      </div>
    </div>
  `;
}

export function bindRowActions(container, handlers) {
  if (!container) return;
  container.querySelectorAll(".row-actions").forEach((wrap) => {
    const btn = wrap.querySelector(".row-menu-btn");
    const dropdown = wrap.querySelector(".dropdown");
    if (!btn || !dropdown) return;

    const closeDropdown = () => {
      btn.classList.remove(OPEN_CLASS);
      btn.setAttribute("aria-expanded", "false");
      dropdown.setAttribute("hidden", "");
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = btn.classList.toggle(OPEN_CLASS);
      btn.setAttribute("aria-expanded", isOpen);
      dropdown.toggleAttribute("hidden", !isOpen);
    });

    dropdown.querySelectorAll(".dropdown-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        const action = item.getAttribute("data-action");
        closeDropdown();
        const row = wrap.closest("tr") || wrap.closest("[data-id]");
        const id = row ? row.getAttribute("data-id") : null;
        if (action === "edit") handlers.onEdit(id, row);
        if (action === "delete") handlers.onDelete(id, row);
      });
    });
  });

  document.addEventListener("click", () => {
    const openBtns = container.querySelectorAll(".row-actions .row-menu-btn.open");
    openBtns.forEach((b) => {
      b.classList.remove(OPEN_CLASS);
      b.setAttribute("aria-expanded", "false");
      const dd = b.nextElementSibling;
      if (dd) dd.setAttribute("hidden", "");
    });
  });
}
