import { HistoryEntry } from "./HistoryEntry.js";
import { Lead } from "./Lead.js";
import { LeadStatus } from "./LeadStatus.js";

/**
 * DESIGN PATTERN #1: BUILDER (Creational - Simple Form)
 * Role: ConcreteBuilder for constructing Lead objects step-by-step.
 * Solves telescoping constructors on Lead (14 fields) and validates all invariants once in build().
 */
export class LeadBuilder {
  constructor(customerName, phoneNumber, setterId, closerId) {
    this.id = null;
    this.customerName = (customerName || "").trim();
    this.phoneNumber = (phoneNumber || "").trim();
    this.setterId = (setterId || "").trim();
    this.closerId = (closerId || "").trim();

    this.email = "";
    this.serviceInterest = "General Consultation";
    this.appointmentDate = "";
    this.appointmentTime = "";
    this.initialNote = "";
    this.setterUser = null;
    this.status = LeadStatus.PENDING;
  }

  setId(id) {
    this.id = id;
    return this;
  }

  setEmail(email) {
    this.email = (email || "").trim();
    return this;
  }

  setServiceInterest(serviceInterest) {
    const trimmed = (serviceInterest || "").trim();
    if (trimmed) {
      this.serviceInterest = trimmed;
    }
    return this;
  }

  setAppointment(date, time) {
    this.appointmentDate = (date || "").trim();
    this.appointmentTime = (time || "").trim();
    return this;
  }

  setInitialNote(note, setterUser = null) {
    this.initialNote = (note || "").trim();
    this.setterUser = setterUser;
    return this;
  }

  /**
   * Validates all required fields and invariants before instantiating Lead.
   */
  build() {
    if (this.customerName.length < 2) {
      throw new Error("Customer name must be at least 2 characters.");
    }

    const digitsOnly = this.phoneNumber.replace(/\D/g, "");
    if (digitsOnly.length < 7) {
      throw new Error("Phone number must contain at least 7 digits.");
    }

    if (!this.appointmentDate || !this.appointmentTime) {
      throw new Error("Appointment date and time are required.");
    }

    if (!this.setterId || !this.closerId) {
      throw new Error("Both setterId and closerId are required.");
    }

    const now = new Date().toISOString();
    const generatedId =
      this.id || `LF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const initialHistory = new HistoryEntry({
      timestamp: now,
      userId: this.setterUser ? this.setterUser.id : this.setterId,
      userName: this.setterUser ? this.setterUser.name : this.setterId,
      userRole: this.setterUser ? this.setterUser.role : "setter",
      fromStatus: null,
      toStatus: this.status,
      note: this.initialNote || "Appointment scheduled and assigned.",
      actionType: "created",
    });

    return new Lead({
      id: generatedId,
      customerName: this.customerName,
      phoneNumber: this.phoneNumber,
      email: this.email,
      serviceInterest: this.serviceInterest,
      appointmentDate: this.appointmentDate,
      appointmentTime: this.appointmentTime,
      setterId: this.setterId,
      closerId: this.closerId,
      status: this.status,
      notes: this.initialNote ? [this.initialNote] : [],
      history: [initialHistory],
      createdAt: now,
      updatedAt: now,
    });
  }
}
