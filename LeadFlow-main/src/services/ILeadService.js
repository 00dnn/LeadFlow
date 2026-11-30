/**
 * DESIGN PATTERN #4: PROTECTION PROXY (Structural) - Subject Interface
 * Abstract service contract shared by LeadService (RealSubject) and LeadServiceProxy (Proxy).
 */
export class ILeadService {
  createAppointment(_data, _setter) {
    throw new Error("override me");
  }

  updateLeadOutcome(_leadId, _newStatus, _note, _closer) {
    throw new Error("override me");
  }

  getLeadsForCloser(_closerId) {
    throw new Error("override me");
  }

  getLeadsBySetter(_setterId) {
    throw new Error("override me");
  }

  getLeadById(_id) {
    throw new Error("override me");
  }

  getAllLeads() {
    throw new Error("override me");
  }

  getStatistics(_user) {
    throw new Error("override me");
  }

  resetToSeedData(_seedLeads) {
    throw new Error("override me");
  }
}
