/**
 * DESIGN PATTERN #2: FACTORY METHOD (Creational) - Product Interface
 * Abstract repository contract enforcing Dependency Inversion (DIP) between LeadService and storage.
 */
export class ILeadRepository {
  save(_lead) {
    throw new Error("override me");
  }

  update(_lead) {
    throw new Error("override me");
  }

  getAll() {
    throw new Error("override me");
  }

  getById(_id) {
    throw new Error("override me");
  }

  getByCloserId(_closerId) {
    throw new Error("override me");
  }

  getBySetterId(_setterId) {
    throw new Error("override me");
  }

  clearAll() {
    throw new Error("override me");
  }

  saveAll(_leads) {
    throw new Error("override me");
  }
}
