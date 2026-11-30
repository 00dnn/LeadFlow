import { InMemoryLeadRepository } from "./InMemoryLeadRepository.js";
import { LocalStorageLeadRepository } from "./LocalStorageLeadRepository.js";

/**
 * DESIGN PATTERN #2: FACTORY METHOD (Creational) - Creator
 * Defines the shared initialization workflow while letting subclasses decide which repository to instantiate.
 */
export class RepositoryCreator {
  createRepository() {
    throw new Error("override me");
  }

  /**
   * Creates the repository and seeds it once if it is empty.
   */
  initializeRepository(seedLeads = []) {
    const repo = this.createRepository();
    if (repo.getAll().length === 0 && seedLeads.length > 0) {
      repo.saveAll(seedLeads);
    }
    return repo;
  }
}

/**
 * ConcreteCreator for browser localStorage persistence.
 */
export class LocalStorageRepositoryCreator extends RepositoryCreator {
  constructor(storageKey = "leadflow_leads", storage = globalThis.localStorage) {
    super();
    this.storageKey = storageKey;
    this.storage = storage;
  }

  createRepository() {
    return new LocalStorageLeadRepository(this.storageKey, this.storage);
  }
}

/**
 * ConcreteCreator for in-memory testing and demos.
 */
export class InMemoryRepositoryCreator extends RepositoryCreator {
  createRepository() {
    return new InMemoryLeadRepository();
  }
}
