import { LEAD_STATUS_LABELS, LeadStatus } from "../models/LeadStatus.js";
import { Observer } from "../services/Observer.js";

/**
 * DESIGN PATTERN #3: OBSERVER (Behavioral) - ConcreteObserver + GRASP Controller
 * Renders role-scoped KPI stats and the filterable leads table.
 */
export class DashboardController extends Observer {
  constructor(leadService, userService, onOpenDetails) {
    super();
    this.leadService = leadService;
    this.userService = userService;
    this.onOpenDetails = onOpenDetails;

    this.searchTerm = "";
    this.statusFilter = "ALL";
  }

  bindEvents() {
    const searchInput = document.getElementById("search-input");
    const statusSelect = document.getElementById("status-filter");
    const resetFiltersBtn = document.getElementById("reset-filters-btn");
    const tableBody = document.getElementById("leads-table-body");

    searchInput.addEventListener("input", (e) => {
      this.searchTerm = e.target.value;
      this.renderTable();
    });

    statusSelect.addEventListener("change", (e) => {
      this.statusFilter = e.target.value;
      this.renderTable();
    });

    resetFiltersBtn.addEventListener("click", () => {
      this.resetFilters();
    });

    tableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lead-id]");
      if (btn && this.onOpenDetails) {
        this.onOpenDetails(btn.getAttribute("data-lead-id"));
      }
    });
  }

  update(_event, _data) {
    this.render();
  }

  render() {
    this.renderRoleBanner();
    this.renderStats();
    this.renderTable();
  }

  renderRoleBanner() {
    const user = this.userService.getActiveUser();
    const titleEl = document.getElementById("workspace-title");
    const subtitleEl = document.getElementById("workspace-subtitle");
    const newBtn = document.getElementById("new-appointment-btn");

    if (user.isSetter()) {
      titleEl.textContent = "Setter Pipeline & Feedback Loop";
      subtitleEl.textContent =
        "Qualify prospects, book appointments for Closers, and inspect read-only consultation outcomes.";
      newBtn.hidden = false;
    } else {
      titleEl.textContent = "Closer Consultation Workboard";
      subtitleEl.textContent =
        "Conduct assigned consultations, update deal stages, and log immutable outcome notes.";
      newBtn.hidden = true;
    }
  }

  renderStats() {
    const user = this.userService.getActiveUser();
    const stats = this.leadService.getStatistics(user);

    document.getElementById("stat-total-label").textContent = user.isSetter()
      ? "Total Submitted"
      : "Assigned Leads";
    document.getElementById("stat-total").textContent = String(stats.total);
    document.getElementById("stat-pending").textContent = String(stats.pending);
    document.getElementById("stat-won").textContent = String(stats.won);
    document.getElementById("stat-rate").textContent = `${stats.conversionRate}%`;
  }

  getFilteredLeads() {
    const user = this.userService.getActiveUser();
    const leads = user.isSetter()
      ? this.leadService.getLeadsBySetter(user.id)
      : this.leadService.getLeadsForCloser(user.id);

    const query = this.searchTerm.trim().toLowerCase();

    return leads.filter((lead) => {
      const matchesStatus =
        this.statusFilter === "ALL" || lead.status === this.statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;

      return (
        lead.customerName.toLowerCase().includes(query) ||
        lead.serviceInterest.toLowerCase().includes(query) ||
        lead.phoneNumber.toLowerCase().includes(query) ||
        lead.id.toLowerCase().includes(query)
      );
    });
  }

  renderTable() {
    const user = this.userService.getActiveUser();
    const counterpartHeader = document.getElementById("counterpart-col-header");
    counterpartHeader.textContent = user.isSetter() ? "Assigned Closer" : "Submitted By";

    const leads = this.getFilteredLeads();
    const tbody = document.getElementById("leads-table-body");
    const emptyState = document.getElementById("empty-state");

    if (leads.length === 0) {
      tbody.innerHTML = "";
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    tbody.innerHTML = leads
      .map((lead) => {
        const counterpartId = user.isSetter() ? lead.closerId : lead.setterId;
        const counterpart = this.userService.getUserById(counterpartId);
        const counterpartName = counterpart ? counterpart.name : counterpartId;
        const statusLabel = LEAD_STATUS_LABELS[lead.status] || lead.status;
        const statusClass = `status-${lead.status.toLowerCase().replaceAll("_", "-")}`;

        return `
          <tr>
            <td>
              <div class="lead-name">${escapeHtml(lead.customerName)}</div>
              <div class="lead-meta">${escapeHtml(lead.id)} • ${escapeHtml(lead.phoneNumber)}</div>
            </td>
            <td>${escapeHtml(lead.serviceInterest)}</td>
            <td>
              <div>${escapeHtml(lead.appointmentDate)}</div>
              <div class="lead-meta">${escapeHtml(lead.appointmentTime)}</div>
            </td>
            <td>${escapeHtml(counterpartName)}</td>
            <td><span class="status-badge ${statusClass}">${escapeHtml(statusLabel)}</span></td>
            <td class="text-right">
              <button type="button" class="btn btn-secondary btn-sm" data-lead-id="${escapeHtml(lead.id)}">
                View Details
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  resetFilters() {
    this.searchTerm = "";
    this.statusFilter = "ALL";
    document.getElementById("search-input").value = "";
    document.getElementById("status-filter").value = "ALL";
    this.renderTable();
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
