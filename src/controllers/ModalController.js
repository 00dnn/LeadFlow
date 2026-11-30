import { LEAD_STATUS_LABELS, LeadStatus } from "../models/LeadStatus.js";
import { Observer } from "../services/Observer.js";

/**
 * DESIGN PATTERN #3: OBSERVER (Behavioral) - ConcreteObserver + GRASP Controller
 * Coordinates the Appointment Creation modal and Lead Details / Audit Timeline modal.
 */
export class ModalController extends Observer {
  constructor(leadService, userService, toastObserver) {
    super();
    this.leadService = leadService;
    this.userService = userService;
    this.toastObserver = toastObserver;
    this.currentLeadId = null;
  }

  bindEvents() {
    document
      .getElementById("close-create-modal")
      .addEventListener("click", () => this.closeCreateModal());
    document
      .getElementById("cancel-create-btn")
      .addEventListener("click", () => this.closeCreateModal());
    document
      .getElementById("close-details-modal")
      .addEventListener("click", () => this.closeDetailsModal());

    document
      .getElementById("create-lead-form")
      .addEventListener("submit", (e) => this._handleCreateSubmit(e));

    document
      .getElementById("closer-update-form")
      .addEventListener("submit", (e) => this._handleCloserUpdateSubmit(e));
  }

  update(event, data) {
    if (event === "lead:updated" && data && this.currentLeadId === data.id) {
      this.refreshCurrentDetails();
    } else if (event === "user:switched" || event === "leads:reset") {
      this.closeCreateModal();
      this.closeDetailsModal();
    }
  }

  populateCloserOptions() {
    const select = document.getElementById("input-closer");
    const closers = this.userService.getClosers();
    select.innerHTML = closers
      .map(
        (closer) =>
          `<option value="${escapeHtml(closer.id)}">${escapeHtml(closer.name)}</option>`
      )
      .join("");
  }

  openCreateModal() {
    this.populateCloserOptions();
    document.getElementById("create-lead-form").reset();
    document.getElementById("create-error").hidden = true;
    document.getElementById("create-modal").hidden = false;
  }

  closeCreateModal() {
    document.getElementById("create-modal").hidden = true;
  }

  openLeadDetails(leadId) {
    this.currentLeadId = leadId;
    this.refreshCurrentDetails();
    document.getElementById("details-modal").hidden = false;
  }

  closeDetailsModal() {
    this.currentLeadId = null;
    document.getElementById("details-modal").hidden = true;
  }

  refreshCurrentDetails() {
    if (!this.currentLeadId) return;
    const lead = this.leadService.getLeadById(this.currentLeadId);
    if (!lead) {
      this.closeDetailsModal();
      return;
    }

    const activeUser = this.userService.getActiveUser();
    const setter = this.userService.getUserById(lead.setterId);
    const closer = this.userService.getUserById(lead.closerId);
    const statusLabel = LEAD_STATUS_LABELS[lead.status] || lead.status;
    const statusClass = `status-${lead.status.toLowerCase().replaceAll("_", "-")}`;

    document.getElementById("detail-title").textContent = `${lead.customerName} (${lead.id})`;
    const badgeEl = document.getElementById("detail-status-badge");
    badgeEl.textContent = statusLabel;
    badgeEl.className = `status-badge ${statusClass}`;

    document.getElementById("detail-meta").innerHTML = `
      <div><strong>Phone:</strong> ${escapeHtml(lead.phoneNumber)}</div>
      <div><strong>Email:</strong> ${escapeHtml(lead.email || "—")}</div>
      <div><strong>Interest:</strong> ${escapeHtml(lead.serviceInterest)}</div>
      <div><strong>Appointment:</strong> ${escapeHtml(lead.appointmentDate)} at ${escapeHtml(lead.appointmentTime)}</div>
      <div><strong>Setter:</strong> ${escapeHtml(setter ? setter.name : lead.setterId)}</div>
      <div><strong>Closer:</strong> ${escapeHtml(closer ? closer.name : lead.closerId)}</div>
    `;

    const timelineEl = document.getElementById("detail-timeline");
    timelineEl.innerHTML = [...lead.history]
      .reverse()
      .map((entry) => {
        const transitionText = entry.fromStatus
          ? `${LEAD_STATUS_LABELS[entry.fromStatus] || entry.fromStatus} -> ${LEAD_STATUS_LABELS[entry.toStatus] || entry.toStatus}`
          : `Created as ${LEAD_STATUS_LABELS[entry.toStatus] || entry.toStatus}`;
        const formattedTime = new Date(entry.timestamp).toLocaleString();

        return `
          <li class="timeline-item">
            <div class="timeline-header">
              <strong>${escapeHtml(transitionText)}</strong>
              <span class="timeline-time">${escapeHtml(formattedTime)}</span>
            </div>
            <div class="timeline-author">${escapeHtml(entry.userName)} (${escapeHtml(entry.userRole)})</div>
            ${entry.note ? `<p class="timeline-note">${escapeHtml(entry.note)}</p>` : ""}
          </li>
        `;
      })
      .join("");

    const closerForm = document.getElementById("closer-update-form");
    const readonlyNotice = document.getElementById("setter-readonly-notice");
    const canEditOutcome = activeUser.isCloser() && lead.closerId === activeUser.id;

    if (canEditOutcome) {
      closerForm.hidden = false;
      readonlyNotice.hidden = true;
      const statusSelect = document.getElementById("update-status-select");
      statusSelect.innerHTML = Object.values(LeadStatus)
        .map(
          (status) =>
            `<option value="${status}" ${status === lead.status ? "selected" : ""}>${escapeHtml(LEAD_STATUS_LABELS[status])}</option>`
        )
        .join("");
      document.getElementById("update-note-input").value = "";
      document.getElementById("update-error").hidden = true;
    } else {
      closerForm.hidden = true;
      readonlyNotice.hidden = false;
    }
  }

  _handleCreateSubmit(event) {
    event.preventDefault();
    const errorEl = document.getElementById("create-error");
    errorEl.hidden = true;

    const payload = {
      customerName: document.getElementById("input-name").value,
      phoneNumber: document.getElementById("input-phone").value,
      email: document.getElementById("input-email").value,
      serviceInterest: document.getElementById("input-service").value,
      appointmentDate: document.getElementById("input-date").value,
      appointmentTime: document.getElementById("input-time").value,
      closerId: document.getElementById("input-closer").value,
      note: document.getElementById("input-note").value,
    };

    try {
      const activeUser = this.userService.getActiveUser();
      this.leadService.createAppointment(payload, activeUser);
      this.closeCreateModal();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.hidden = false;
      this.toastObserver.show(err.message, "error");
    }
  }

  _handleCloserUpdateSubmit(event) {
    event.preventDefault();
    if (!this.currentLeadId) return;

    const errorEl = document.getElementById("update-error");
    errorEl.hidden = true;

    const newStatus = document.getElementById("update-status-select").value;
    const note = document.getElementById("update-note-input").value;

    try {
      const activeUser = this.userService.getActiveUser();
      this.leadService.updateLeadOutcome(this.currentLeadId, newStatus, note, activeUser);
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.hidden = false;
      this.toastObserver.show(err.message, "error");
    }
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
