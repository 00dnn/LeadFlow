import { Observer } from "../services/Observer.js";

/**
 * Coordinates application bootstrapping, header identity display, and user role switching.
 */
export class AppController extends Observer {
  constructor(leadService, userService, dashboardController, modalController, seedFactory) {
    super();
    this.leadService = leadService;
    this.userService = userService;
    this.dashboardController = dashboardController;
    this.modalController = modalController;
    this.seedFactory = seedFactory;
  }

  init() {
    this.renderUserSwitcherOptions();
    this.renderHeaderUserInfo();
    this.dashboardController.bindEvents();
    this.modalController.bindEvents();

    document.getElementById("user-switcher").addEventListener("change", (e) => {
      this.userService.setActiveUser(e.target.value);
    });

    document.getElementById("new-appointment-btn").addEventListener("click", () => {
      this.modalController.openCreateModal();
    });

    document.getElementById("reset-demo-btn").addEventListener("click", () => {
      this.leadService.resetToSeedData(this.seedFactory(this.userService));
    });

    this.dashboardController.render();
  }

  update(event, _data) {
    if (event === "user:switched") {
      this.renderHeaderUserInfo();
    }
  }

  renderUserSwitcherOptions() {
    const switcher = document.getElementById("user-switcher");
    const activeUser = this.userService.getActiveUser();
    switcher.innerHTML = this.userService
      .getAllUsers()
      .map(
        (user) =>
          `<option value="${user.id}" ${user.id === activeUser.id ? "selected" : ""}>${user.name} (${user.role.toUpperCase()})</option>`
      )
      .join("");
  }

  renderHeaderUserInfo() {
    const activeUser = this.userService.getActiveUser();
    document.getElementById("active-user-avatar").textContent = activeUser.avatar;
    document.getElementById("active-user-name").textContent = activeUser.name;
    const rolePill = document.getElementById("active-user-role");
    rolePill.textContent = activeUser.role.toUpperCase();
    rolePill.className = `role-pill role-${activeUser.role}`;
  }
}
