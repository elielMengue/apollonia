export function getInitials(name) {
    return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }
  
  export function getColorClass(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return `avatar-${Math.abs(hash) % 8}`;
  }
  
  export function renderAvatar(name, size = '') {
    const initials = getInitials(name);
    const colorClass = getColorClass(name);
    return `<div class="avatar ${colorClass} ${size}">${initials}</div>`;
  }