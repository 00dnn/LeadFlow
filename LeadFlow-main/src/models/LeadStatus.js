/**
 * Valid pipeline stages for a Lead.
 */
export const LeadStatus = Object.freeze({
  PENDING: "PENDING",
  CONTACTED: "CONTACTED",
  INTERESTED: "INTERESTED",
  FOLLOW_UP_REQUIRED: "FOLLOW_UP_REQUIRED",
  NO_ANSWER: "NO_ANSWER",
  WON: "WON",
  LOST: "LOST",
});

export const LEAD_STATUS_LABELS = Object.freeze({
  [LeadStatus.PENDING]: "Pending",
  [LeadStatus.CONTACTED]: "Contacted",
  [LeadStatus.INTERESTED]: "Interested",
  [LeadStatus.FOLLOW_UP_REQUIRED]: "Follow-Up Required",
  [LeadStatus.NO_ANSWER]: "No Answer",
  [LeadStatus.WON]: "Won",
  [LeadStatus.LOST]: "Lost",
});

const VALID_STATUSES = new Set(Object.values(LeadStatus));

/**
 * Checks whether a status string is a recognized LeadStatus value.
 */
export function isValidLeadStatus(status) {
  return VALID_STATUSES.has(status);
}
