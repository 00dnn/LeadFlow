import { Lead } from "../models/Lead.js";
import { ILeadRepository } from "./ILeadRepository.js";

/**
 * DESIGN PATTERN #2: FACTORY METHOD (Creational) - ConcreteProduct
 * In-memory repository storing serialized snapshots so callers cannot mutate persisted state by reference.
 */
export class InMemoryLeadRepository extends ILeadRepository {
  constructor() {
    super();
    this._items = [];
  }

  save(lead) {
    this._items.push(lead.toJSON());
  }

  update(lead) {
    const index = this._items.findIndex((item) => item.id === lead.id);
    if (index === -1) {
      throw new Error(`Lead ${lead.id} not found for update.`);
    }
    this._items[index] = lead.toJSON();
  }

  getAll() {
    return this._items.map((raw) => Lead.fromJSON(raw));
  }

  getById(id) {
    const found = this._items.find((item) => item.id === id);
    return found ? Lead.fromJSON(found) : null;
  }

  getByCloserId(closerId) {
    return this.getAll().filter((lead) => lead.closerId === closerId);
  }

  getBySetterId(setterId) {
    return this.getAll().filter((lead) => lead.setterId === setterId);
  }

  clearAll() {
    this._items = [];
  }

  saveAll(leads) {
    this._items = leads.map((lead) => lead.toJSON());
  }
}
