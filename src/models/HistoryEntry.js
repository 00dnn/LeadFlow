/**
 * Immutable audit log entry recording creation, notes, or status transitions on a Lead.
 */
export class HistoryEntry {
  constructor({
    id = `HIS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    timestamp = new Date().toISOString(),
    userId,
    userName,
    userRole,
    fromStatus = null,
    toStatus = null,
    note = "",
    actionType = "status_changed",
  }) {
    this.id = id;
    this.timestamp = timestamp;
    this.userId = userId;
    this.userName = userName;
    this.userRole = userRole;
    this.fromStatus = fromStatus;
    this.toStatus = toStatus;
    this.note = note;
    this.actionType = actionType;

    // Enforce immutability so historical audit records cannot be altered after creation.
    Object.freeze(this);
  }

  toJSON() {
    return {
      id: this.id,
      timestamp: this.timestamp,
      userId: this.userId,
      userName: this.userName,
      userRole: this.userRole,
      fromStatus: this.fromStatus,
      toStatus: this.toStatus,
      note: this.note,
      actionType: this.actionType,
    };
  }

  static fromJSON(raw) {
    return new HistoryEntry(raw);
  }
}
