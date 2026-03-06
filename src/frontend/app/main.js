import { renderSidebar } from "./core/sidebar.js";
import { Router } from "./router.js";
import { renderEmployeesPage } from "./pages/employees.js";
import { renderDepartmentsPage } from "./pages/departments.js";

const router = new Router();

router.register("employees", renderEmployeesPage);
router.register("departments", renderDepartmentsPage);
router.register("dashboard", renderEmployeesPage);

function initLayout() {
  const root = document.getElementById("app");
  if (!root) return;

  root.innerHTML = `
    <div class="app-shell">
      ${renderSidebar()}
      <main class="main-content">
        <div id="main-content"></div>
      </main>
    </div>
  `;

  document
    .querySelectorAll(".nav-item[data-route]")
    .forEach((item) => {
      item.addEventListener("click", () => {
        const route = item.getAttribute("data-route");

        document
          .querySelectorAll(".nav-item")
          .forEach((el) => el.classList.remove("active"));
        item.classList.add("active");

        router.navigate(route);
      });
    });
}

window.addEventListener("DOMContentLoaded", () => {
  initLayout();
  router.navigate("employees");
});

