import { Observer } from "../services/Observer.js";

/**
 * DESIGN PATTERN #3: OBSERVER (Behavioral) - ConcreteObserver
 * Displays temporary toast notifications when domain events occur or controllers report errors.
 */
export class ToastObserver extends Observer {
  constructor(containerEl) {
    super();
    this.containerEl = containerEl;
  }

  update(event, data) {
    if (event === "lead:created" && data) {
      this.show(`Appointment scheduled for ${data.customerName}`, "success");
    } else if (event === "lead:updated" && data) {
      this.show(`Updated ${data.customerName} to ${data.status}`, "info");
    } else if (event === "user:switched" && data) {
      this.show(`Switched workspace to ${data.name} (${data.role})`, "info");
    } else if (event === "leads:reset") {
      this.show("Demo data reset to initial state", "info");
    }
  }

  show(message, type = "info") {
    if (!this.containerEl) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    this.containerEl.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3200);
  }
}
