import { ILeadService } from "./ILeadService.js";

/**
 * DESIGN PATTERN #4: PROTECTION PROXY (Structural) - Proxy
 * Controls access to LeadService write operations without mixing role/ownership checks into business logic.
 */
export class LeadServiceProxy extends ILeadService {
  constructor(realService, userService) {
    super();
    this.realService = realService;
    this.userService = userService;
  }

  createAppointment(data, setter) {
    if (!setter || !setter.isSetter()) {
      throw new Error("Access denied: only Appointment Setters can schedule appointments.");
    }

    const assignedCloser = this.userService.getUserById(data && data.closerId);
    if (!assignedCloser || !assignedCloser.isCloser()) {
      throw new Error("Invalid closer assignment.");
    }

    return this.realService.createAppointment(data, setter);
  }

  updateLeadOutcome(leadId, newStatus, note, closer) {
    if (!closer || !closer.isCloser()) {
      throw new Error("Access denied: only Closers can update lead outcomes.");
    }

    const lead = this.realService.getLeadById(leadId);
    if (!lead) {
      throw new Error(`Lead not found: ${leadId}`);
    }

    if (lead.closerId !== closer.id) {
      throw new Error("Access denied: you can only update leads assigned to you.");
    }

    return this.realService.updateLeadOutcome(leadId, newStatus, note, closer);
  }

  getLeadsForCloser(closerId) {
    return this.realService.getLeadsForCloser(closerId);
  }

  getLeadsBySetter(setterId) {
    return this.realService.getLeadsBySetter(setterId);
  }

  getLeadById(id) {
    return this.realService.getLeadById(id);
  }

  getAllLeads() {
    return this.realService.getAllLeads();
  }

  getStatistics(user) {
    return this.realService.getStatistics(user);
  }

  resetToSeedData(seedLeads) {
    return this.realService.resetToSeedData(seedLeads);
  }
}
