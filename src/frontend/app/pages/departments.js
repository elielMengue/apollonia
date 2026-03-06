import { icons } from "../core/icons.js";
import { renderAvatar } from "../core/avatar.js";
import { openModal } from "../components/modal.js";
import { openConfirmDialog } from "../components/confirmDialog.js";
import { renderRowActionsDropdown, bindRowActions } from "../components/rowActions.js";
import { showToast } from "../components/toast.js";

const API_BASE = "/departments";

async function fetchDepartments() {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error("Failed to fetch departments");
  return res.json();
}

async function createDepartment(payload) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(body.error) ? body.error.join(", ") : body.error ?? "Failed to create department");
  }
  return res.json();
}

async function updateDepartment(id, payload) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(body.error) ? body.error.join(", ") : body.error ?? "Failed to update department");
  }
  return res.json();
}

async function deleteDepartment(id) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to delete department");
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function openDepartmentFormModal(mode, department, onSaved) {
  const isEdit = mode === "edit";
  const title = isEdit ? "Edit department" : "New department";
  const initialId = isEdit && department ? department.id : "";
  const initialName = isEdit && department ? department.name : "";
  const initialDescription = isEdit && department ? (department.description || "") : "";

  const bodyHtml = `
    <form id="department-form">
      <div class="form-field">
        <label class="form-label" for="dept-id">Department ID</label>
        <input id="dept-id" class="form-input" name="id" value="${escapeHtml(initialId)}" ${isEdit ? "readonly" : ""} required />
      </div>
      <div class="form-field">
        <label class="form-label" for="dept-name">Name</label>
        <input id="dept-name" class="form-input" name="name" value="${escapeHtml(initialName)}" required />
      </div>
      <div class="form-field">
        <label class="form-label" for="dept-description">Description</label>
        <input id="dept-description" class="form-input" name="description" value="${escapeHtml(initialDescription)}" />
      </div>
    </form>
  `;

  const footerHtml = `
    <button type="button" class="btn btn-ghost" data-modal-cancel>Cancel</button>
    <button type="submit" form="department-form" class="btn btn-primary">${isEdit ? "Save changes" : "Create"}</button>
  `;

  const { overlay, close } = openModal({
    title,
    bodyHtml,
    footerHtml,
  });

  overlay.querySelector("[data-modal-cancel]").addEventListener("click", close);
  overlay.querySelector("#department-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const id = form.id.value.trim();
    const name = form.name.value.trim();
    const description = form.description.value.trim();

    if (!id || !name) {
      showToast("ID and name are required.", "error");
      return;
    }

    const payload = { id, name, description: description || undefined };

    try {
      if (isEdit) {
        await updateDepartment(id, payload);
        showToast("Department updated.", "success");
      } else {
        await createDepartment(payload);
        showToast("Department created.", "success");
      }
      close();
      onSaved?.();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to save department", "error");
    }
  });
}

export async function renderDepartmentsPage() {
  const container = document.getElementById("main-content");
  if (!container) return;

  container.innerHTML = `
    <header class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Departments</h1>
      </div>
      <div class="page-header__right">
        <button class="btn btn-primary" id="dept-add-btn">
          ${icons.plus}
          New department
        </button>
      </div>
    </header>
    <section class="page-content">
      <div class="info-banner">
        <div class="info-banner__title">Departments</div>
      </div>
      <div id="dept-grid-area">
        <div class="empty-state">
          <div class="spinner"></div>
          <div class="empty-state__text">Loading departments...</div>
        </div>
      </div>
    </section>
  `;

  try {
    const departments = await fetchDepartments();
    const area = document.getElementById("dept-grid-area");
    if (!area) return;

    if (!departments.length) {
      area.innerHTML = `
        <div class="empty-state">
          ${icons.dept}
          <div class="empty-state__title">No departments yet</div>
          <div class="empty-state__text">
            Start by adding departments.
          </div>
        </div>
      `;
    } else {
      const cards = departments
        .map(
          (dept) => `
          <article class="dept-card" data-id="${escapeHtml(dept.id)}">
            <div class="dept-card__header">
              <div class="dept-card__icon">
                ${icons.dept}
              </div>
              ${renderRowActionsDropdown({})}
            </div>
            <h2 class="dept-card__name">${escapeHtml(dept.name)}</h2>
            <p class="dept-card__count">
              ${escapeHtml(dept.description || "No description yet")}
            </p>
            <div class="dept-card__avatars">
              ${renderAvatar(dept.name)}
              <div class="dept-card__avatars-more">+3</div>
            </div>
          </article>
        `,
        )
        .join("");

      area.innerHTML = `<div class="dept-grid">${cards}</div>`;

      bindRowActions(area, {
        onEdit(id) {
          const department = departments.find((d) => d.id === id);
          if (department) openDepartmentFormModal("edit", department, () => renderDepartmentsPage());
        },
        onDelete(id) {
          openConfirmDialog({
            title: "Delete department",
            message: "Are you sure you want to remove this department? This action cannot be undone.",
            confirmLabel: "Delete",
            cancelLabel: "Cancel",
            danger: true,
            onConfirm: async () => {
              try {
                await deleteDepartment(id);
                showToast("Department removed.", "success");
                await renderDepartmentsPage();
              } catch (err) {
                showToast(err instanceof Error ? err.message : "Unable to delete department", "error");
              }
            },
          });
        },
      });
    }

    const addBtn = document.getElementById("dept-add-btn");
    if (addBtn) {
      addBtn.addEventListener("click", () => openDepartmentFormModal("create", null, () => renderDepartmentsPage()));
    }
  } catch (e) {
    const area = document.getElementById("dept-grid-area");
    if (area) {
      area.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__title">Unable to load departments</div>
          <div class="empty-state__text">Please check your connection or try again later.</div>
        </div>
      `;
      showToast("Failed to load departments.", "error");
    }
  }
}
