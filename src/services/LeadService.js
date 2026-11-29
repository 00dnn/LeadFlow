import { LeadBuilder } from "../models/LeadBuilder.js";
import { LeadStatus } from "../models/LeadStatus.js";
import { ILeadService } from "./ILeadService.js";

/**
 * DESIGN PATTERN #4: PROTECTION PROXY (Structural) - RealSubject
 * Core business service focused purely on lead lifecycle and metrics (SRP).
 * Authorization checks are handled externally by LeadServiceProxy.
 */
export class LeadService extends ILeadService {
  constructor(repository, userService, eventEmitter) {
    super();
    this.repository = repository;
    this.userService = userService;
    this.eventEmitter = eventEmitter;
  }

  createAppointment(data, setter) {
    const lead = new LeadBuilder(
      data.customerName,
      data.phoneNumber,
      setter.id,
      data.closerId
    )
      .setEmail(data.email)
      .setServiceInterest(data.serviceInterest)
      .setAppointment(data.appointmentDate, data.appointmentTime)
      .setInitialNote(data.note, setter)
      .build();

    this.repository.save(lead);
    this.eventEmitter.notifyObservers("lead:created", lead);
    return lead;
  }

  updateLeadOutcome(leadId, newStatus, note, closer) {
    const lead = this.repository.getById(leadId);
    if (!lead) {
      throw new Error(`Lead not found: ${leadId}`);
    }

    lead.updateStatus(newStatus, note, closer);
    this.repository.update(lead);
    this.eventEmitter.notifyObservers("lead:updated", lead);
    return lead;
  }

  getLeadsForCloser(closerId) {
    return this.repository.getByCloserId(closerId);
  }

  getLeadsBySetter(setterId) {
    return this.repository.getBySetterId(setterId);
  }

  getLeadById(id) {
    return this.repository.getById(id);
  }

  getAllLeads() {
    return this.repository.getAll();
  }

  getStatistics(user) {
    const leads = user.isSetter()
      ? this.getLeadsBySetter(user.id)
      : this.getLeadsForCloser(user.id);

    const total = leads.length;
    const pending = leads.filter((l) => l.status === LeadStatus.PENDING).length;
    const won = leads.filter((l) => l.status === LeadStatus.WON).length;
    const lost = leads.filter((l) => l.status === LeadStatus.LOST).length;
    const active = total - won - lost;
    const closedTotal = won + lost;
    const conversionRate =
      closedTotal > 0 ? Math.round((won / closedTotal) * 100) : 0;

    return { total, pending, active, won, lost, conversionRate };
  }

  resetToSeedData(seedLeads) {
    this.repository.clearAll();
    this.repository.saveAll(seedLeads);
    this.eventEmitter.notifyObservers("leads:reset", seedLeads);
  }
}
