import { LeadBuilder } from "../models/LeadBuilder.js";
import { LeadStatus } from "../models/LeadStatus.js";

/**
 * Generates realistic demo leads covering all pipeline stages and role handoffs.
 */
export function createSeedLeads(userService) {
  const sarah = userService.getUserById("setter-1");
  const maya = userService.getUserById("setter-2");
  const alex = userService.getUserById("closer-1");
  const jordan = userService.getUserById("closer-2");

  const lead1 = new LeadBuilder("Elena Vance", "+1 (555) 234-8910", sarah.id, alex.id)
    .setId("LF-1001")
    .setEmail("elena.vance@northstar.io")
    .setServiceInterest("Enterprise SaaS Plan")
    .setAppointment("2026-12-03", "10:00")
    .setInitialNote("Qualified inbound demo request; budget approved for Q1.", sarah)
    .build();

  const lead2 = new LeadBuilder("Marcus Thorne", "+1 (555) 398-4421", sarah.id, alex.id)
    .setId("LF-1002")
    .setEmail("m.thorne@apexlogistics.com")
    .setServiceInterest("CRM Migration Package")
    .setAppointment("2026-12-01", "14:30")
    .setInitialNote("Looking to migrate 40 sales seats before year end.", sarah)
    .build();
  lead2.updateStatus(
    LeadStatus.CONTACTED,
    "Completed discovery call; sent migration scope summary.",
    alex
  );
  lead2.updateStatus(
    LeadStatus.WON,
    "Signed annual contract for 45 seats after pricing review.",
    alex
  );

  const lead3 = new LeadBuilder("Claire Dubois", "+1 (555) 712-9034", sarah.id, jordan.id)
    .setId("LF-1003")
    .setEmail("claire@atelier-dubois.fr")
    .setServiceInterest("Growth Advisory")
    .setAppointment("2026-12-04", "11:15")
    .setInitialNote("Requested custom onboarding timeline for European team.", sarah)
    .build();
  lead3.updateStatus(
    LeadStatus.INTERESTED,
    "Strong product fit; reviewing security questionnaire with IT.",
    jordan
  );

  const lead4 = new LeadBuilder("Devon Brooks", "+1 (555) 841-2209", maya.id, alex.id)
    .setId("LF-1004")
    .setEmail("dbrooks@harborhealth.org")
    .setServiceInterest("Compliance & Audit Suite")
    .setAppointment("2026-12-02", "16:00")
    .setInitialNote("Needs HIPAA-ready audit logs for 3 regional clinics.", maya)
    .build();
  lead4.updateStatus(
    LeadStatus.FOLLOW_UP_REQUIRED,
    "Asked for updated ROI breakdown before Friday committee meeting.",
    alex
  );

  const lead5 = new LeadBuilder("Nadia Al-Mansoor", "+1 (555) 609-7752", maya.id, jordan.id)
    .setId("LF-1005")
    .setEmail("nadia@crescentretail.com")
    .setServiceInterest("Omnichannel Analytics")
    .setAppointment("2026-12-05", "09:30")
    .setInitialNote("Expanding to 12 storefronts; wants KPI dashboard walkthrough.", maya)
    .build();

  return [lead1, lead2, lead3, lead4, lead5];
}
