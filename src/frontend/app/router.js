export class Router {
    constructor() {
      this.routes = {};
      this.current = null;
    }
  
    register(name, handler) {
      this.routes[name] = handler;
    }
  
    navigate(name) {
      const handler = this.routes[name];
      if (!handler) return console.warn(`No route: ${name}`);
      this.current = name;
      const content = document.getElementById('main-content');
      content.innerHTML = '';
      handler();
    }
  }