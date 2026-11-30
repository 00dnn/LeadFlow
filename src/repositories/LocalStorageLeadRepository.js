import { Lead } from "../models/Lead.js";
import { ILeadRepository } from "./ILeadRepository.js";

/**
 * DESIGN PATTERN #2: FACTORY METHOD (Creational) - ConcreteProduct
 * Persists Lead aggregates in browser localStorage (or any Web Storage-compatible object).
 */
export class LocalStorageLeadRepository extends ILeadRepository {
  constructor(storageKey = "leadflow_leads", storage = globalThis.localStorage) {
    super();
    if (!storage) {
      throw new Error("LocalStorageLeadRepository requires a storage implementation.");
    }
    this.storageKey = storageKey;
    this.storage = storage;
  }

  _readRaw() {
    try {
      const rawText = this.storage.getItem(this.storageKey);
      if (!rawText) return [];
      const parsed = JSON.parse(rawText);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _writeRaw(items) {
    this.storage.setItem(this.storageKey, JSON.stringify(items));
  }

  _mapToDomain(rawJson) {
    return Lead.fromJSON(rawJson);
  }

  save(lead) {
    const items = this._readRaw();
    items.push(lead.toJSON());
    this._writeRaw(items);
  }

  update(lead) {
    const items = this._readRaw();
    const index = items.findIndex((item) => item.id === lead.id);
    if (index === -1) {
      throw new Error(`Lead ${lead.id} not found for update.`);
    }
    items[index] = lead.toJSON();
    this._writeRaw(items);
  }

  getAll() {
    return this._readRaw().map((raw) => this._mapToDomain(raw));
  }

  getById(id) {
    const found = this._readRaw().find((item) => item.id === id);
    return found ? this._mapToDomain(found) : null;
  }

  getByCloserId(closerId) {
    return this.getAll().filter((lead) => lead.closerId === closerId);
  }

  getBySetterId(setterId) {
    return this.getAll().filter((lead) => lead.setterId === setterId);
  }

  clearAll() {
    this.storage.removeItem(this.storageKey);
  }

  saveAll(leads) {
    this._writeRaw(leads.map((lead) => lead.toJSON()));
  }
}
