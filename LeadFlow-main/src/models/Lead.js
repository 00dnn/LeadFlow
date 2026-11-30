import { HistoryEntry } from "./HistoryEntry.js";
import { LeadStatus, isValidLeadStatus } from "./LeadStatus.js";

/**
 * Core Domain Aggregate Root representing a qualified prospect appointment.
 * Applies GRASP Information Expert & Creator by owning its status transitions and HistoryEntry trail.
 */
export class Lead {
  constructor({
    id,
    customerName,
    phoneNumber,
    email = "",
    serviceInterest = "General Consultation",
    appointmentDate,
    appointmentTime,
    setterId,
    closerId,
    status = LeadStatus.PENDING,
    notes = [],
    history = [],
    createdAt = new Date().toISOString(),
    updatedAt = createdAt,
  }) {
    this.id = id;
    this.customerName = customerName;
    this.phoneNumber = phoneNumber;
    this.email = email;
    this.serviceInterest = serviceInterest;
    this.appointmentDate = appointmentDate;
    this.appointmentTime = appointmentTime;
    this.setterId = setterId;
    this.closerId = closerId;
    this.status = status;
    this.notes = [...notes];
    this.history = history.map((entry) =>
      entry instanceof HistoryEntry ? entry : HistoryEntry.fromJSON(entry)
    );
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  /**
   * Appends a standalone note and records an immutable audit entry.
   */
  addNote(note, user) {
    const trimmedNote = (note || "").trim();
    if (!trimmedNote) {
      throw new Error("Note cannot be empty.");
    }

    const now = new Date().toISOString();
    this.notes.push(trimmedNote);
    this.history.push(
      new HistoryEntry({
        timestamp: now,
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        fromStatus: this.status,
        toStatus: this.status,
        note: trimmedNote,
        actionType: "note_added",
      })
    );
    this.updatedAt = now;
  }

  /**
   * Advances lead status and appends an immutable audit trail entry.
   */
  updateStatus(newStatus, note, user) {
    if (!isValidLeadStatus(newStatus)) {
      throw new Error(`Invalid lead status: ${newStatus}`);
    }

    const trimmedNote = (note || "").trim();
    const now = new Date().toISOString();
    const previousStatus = this.status;

    this.history.push(
      new HistoryEntry({
        timestamp: now,
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        fromStatus: previousStatus,
        toStatus: newStatus,
        note: trimmedNote,
        actionType: "status_changed",
      })
    );

    this.status = newStatus;
    if (trimmedNote) {
      this.notes.push(trimmedNote);
    }
    this.updatedAt = now;
  }

  toJSON() {
    return {
      id: this.id,
      customerName: this.customerName,
      phoneNumber: this.phoneNumber,
      email: this.email,
      serviceInterest: this.serviceInterest,
      appointmentDate: this.appointmentDate,
      appointmentTime: this.appointmentTime,
      setterId: this.setterId,
      closerId: this.closerId,
      status: this.status,
      notes: [...this.notes],
      history: this.history.map((entry) => entry.toJSON()),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  static fromJSON(raw) {
    return new Lead({
      ...raw,
      history: Array.isArray(raw.history)
        ? raw.history.map((entry) => HistoryEntry.fromJSON(entry))
        : [],
    });
  }
}
