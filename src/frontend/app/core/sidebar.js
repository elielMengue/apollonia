import { icons } from './icons.js';

const NAV_ITEMS = [
  { label: 'Dashboard',      icon: 'dashboard', route: 'dashboard' },
  { label: 'Employees',         icon: 'people',    route: 'employees' },
  { label: 'Departments',    icon: 'dept',      route: 'departments' },
];

export function renderSidebar() {
  return `
    <aside class="sidebar">
      <div class="sidebar__brand">
        <div class="sidebar__logo">${icons.logo}</div>
        <span class="sidebar__brand-name">Apollonia - HR</span>
        <button class="sidebar__toggle">${icons.sidebar}</button>
      </div>

      <nav class="sidebar__nav">
        ${NAV_ITEMS.map(item => `
          <div class="nav-item ${item.route === 'employees' ? 'active' : ''}" data-route="${item.route}">
            ${icons[item.icon] || ''}
            <span>${item.label}</span>
          </div>
        `).join('')}
      </nav>

      <div class="sidebar__bottom">
        <div class="nav-item sidebar__settings" data-route="settings">
          ${icons.settings}
          <span>Setting</span>
        </div>
        <div class="nav-item sidebar__settings">
          ${icons.support}
          <span>Support</span>
        </div>
        <div class="sidebar__user">
          <div class="sidebar__user-avatar avatar-4">JD</div>
          <div class="sidebar__user-info">
            <div class="sidebar__user-name">John Doe</div>
            <div class="sidebar__user-email">conact@hr.com</div>
          </div>
          <span class="sidebar__user-caret">${icons.chevronDown}</span>
        </div>
      </div>
    </aside>
  `;
}