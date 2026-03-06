import { icons } from "../core/icons.js";
import { renderAvatar } from "../core/avatar.js";
import { openModal } from "../components/modal.js";
import { openConfirmDialog } from "../components/confirmDialog.js";
import { renderRowActionsDropdown, bindRowActions } from "../components/rowActions.js";
import { showToast } from "../components/toast.js";

const API_BASE = "/employees";

async function fetchEmployees() {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error("Failed to fetch employees");
  return res.json();
}

async function createEmployee(payload) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(body.error) ? body.error.join(", ") : body.error ?? "Failed to create employee");
  }
  return res.json();
}

async function updateEmployee(id, payload) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(body.error) ? body.error.join(", ") : body.error ?? "Failed to update employee");
  }
  return res.json();
}

async function deleteEmployee(id) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to delete employee");
  }
}

function renderToolbar() {
  return `
    <div class="toolbar">
      <div class="toolbar__left">
        <div class="tabs">
          <div class="tab active">All employees</div>
        </div>
      </div>
      <div class="toolbar__right">
        <div class="toolbar__search">
          <div class="input-field">
            ${icons.search}
            <input type="text" placeholder="Search employees..." id="employee-search" />
          </div>
        </div>
        <button class="btn btn-secondary" id="employee-filter-btn">
          ${icons.filter}
          Filters
        </button>
        <button class="btn btn-primary" id="employee-add-btn">
          ${icons.plus}
          Add employee
        </button>
      </div>
    </div>
  `;
}

function renderTable(employees) {
  if (!employees.length) {
    return `
      <div class="employee-table-wrap">
        <div class="empty-state">
          ${icons.person}
          <div class="empty-state__title">No employees yet</div>
          <div class="empty-state__text">
            Start by adding your first employee to the practice.
          </div>
        </div>
      </div>
    `;
  }

  const rows = employees
    .map(
      (emp) => `
      <tr data-id="${emp.id}">
        <td>
          <div class="checkbox"></div>
        </td>
        <td>
          <div class="employee-cell">
            ${renderAvatar(emp.name + " " + emp.surname)}
            <div class="employee-cell__info">
              <div class="employee-name">${escapeHtml(emp.name)} ${escapeHtml(emp.surname)}</div>
              <div class="employee-email">${escapeHtml(emp.department || "No department")}</div>
            </div>
          </div>
        </td>
        <td>${emp.createdAt ? new Date(emp.createdAt).toLocaleDateString() : "-"}</td>
        <td>
          ${renderRowActionsDropdown({})}
        </td>
      </tr>
    `,
    )
    .join("");

  return `
    <div class="employee-table-wrap">
      <table class="employee-table">
        <thead>
          <tr>
            <th></th>
            <th>
              <span class="th-sort">
                Employee
                ${icons.sort}
              </span>
            </th>
            <th>Joined</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function openEmployeeFormModal(mode, employee, onSaved) {
  const isEdit = mode === "edit";
  const title = isEdit ? "Edit employee" : "Add employee";
  const initialId = isEdit && employee ? employee.id : "";
  const initialName = isEdit && employee ? employee.name : "";
  const initialSurname = isEdit && employee ? employee.surname : "";
  const initialDepartment = isEdit && employee ? (employee.department || "") : "";

  const bodyHtml = `
    <form id="employee-form">
      <div class="form-field">
        <label class="form-label" for="emp-id">Employee ID</label>
        <input id="emp-id" class="form-input" name="id" value="${escapeHtml(initialId)}" ${isEdit ? "readonly" : ""} />
      </div>
      <div class="form-field">
        <label class="form-label" for="emp-name">First name</label>
        <input id="emp-name" class="form-input" name="name" value="${escapeHtml(initialName)}" required />
      </div>
      <div class="form-field">
        <label class="form-label" for="emp-surname">Last name</label>
        <input id="emp-surname" class="form-input" name="surname" value="${escapeHtml(initialSurname)}" required />
      </div>
      <div class="form-field">
        <label class="form-label" for="emp-department">Department ID (optional)</label>
        <input id="emp-department" class="form-input" name="department" value="${escapeHtml(initialDepartment)}" />
      </div>
    </form>
  `;

  const footerHtml = `
    <button type="button" class="btn btn-ghost" data-modal-cancel>Cancel</button>
    <button type="submit" form="employee-form" class="btn btn-primary">${isEdit ? "Save changes" : "Create"}</button>
  `;

  const { overlay, close } = openModal({
    title,
    bodyHtml,
    footerHtml,
    onClose: () => {},
  });

  overlay.querySelector("[data-modal-cancel]").addEventListener("click", close);
  overlay.querySelector("#employee-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const id = form.id.value.trim();
    const name = form.name.value.trim();
    const surname = form.surname.value.trim();
    const department = form.department.value.trim();

    if (!id || !name || !surname) {
      showToast("ID, first name and last name are required.", "error");
      return;
    }

    const payload = { id, name, surname, department: department || undefined };

    try {
      if (isEdit) {
        await updateEmployee(id, payload);
        showToast("Employee updated.", "success");
      } else {
        await createEmployee(payload);
        showToast("Employee created.", "success");
      }
      close();
      onSaved?.();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to save employee", "error");
    }
  });
}

export async function renderEmployeesPage() {
  const container = document.getElementById("main-content");
  if (!container) return;

  container.innerHTML = `
    <header class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Employees</h1>
      </div>
    </header>
    <section class="page-content">
      <div class="info-banner">
        <div class="info-banner__title">Employees</div>
      </div>
      ${renderToolbar()}
      <div id="employee-table-area">
        <div class="empty-state">
          <div class="spinner"></div>
          <div class="empty-state__text">Loading employees...</div>
        </div>
      </div>
    </section>
  `;

  try {
    const employees = await fetchEmployees();
    const area = document.getElementById("employee-table-area");
    if (area) {
      area.innerHTML = renderTable(employees);

      const addBtn = document.getElementById("employee-add-btn");
      if (addBtn) {
        addBtn.addEventListener("click", () => {
          openEmployeeFormModal("create", null, () => renderEmployeesPage());
        });
      }

      bindRowActions(area, {
        onEdit(id) {
          const employee = employees.find((e) => e.id === id);
          if (employee) openEmployeeFormModal("edit", employee, () => renderEmployeesPage());
        },
        onDelete(id) {
          openConfirmDialog({
            title: "Delete employee",
            message: "Are you sure you want to remove this employee? This action cannot be undone.",
            confirmLabel: "Delete",
            cancelLabel: "Cancel",
            danger: true,
            onConfirm: async () => {
              try {
                await deleteEmployee(id);
                showToast("Employee removed.", "success");
                await renderEmployeesPage();
              } catch (err) {
                showToast(err instanceof Error ? err.message : "Unable to delete employee", "error");
              }
            },
          });
        },
      });
    }
  } catch (e) {
    const area = document.getElementById("employee-table-area");
    if (area) {
      area.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__title">Unable to load employees</div>
          <div class="empty-state__text">Please check your connection or try again later.</div>
        </div>
      `;
      showToast("Failed to load employees.", "error");
    }
  }
}
