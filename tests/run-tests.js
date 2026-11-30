import assert from "node:assert/strict";
import { createSeedLeads } from "../src/data/seedLeads.js";
import { LeadBuilder } from "../src/models/LeadBuilder.js";
import { LeadStatus } from "../src/models/LeadStatus.js";
import { ILeadRepository } from "../src/repositories/ILeadRepository.js";
import {
  InMemoryRepositoryCreator,
  LocalStorageRepositoryCreator,
} from "../src/repositories/RepositoryCreator.js";
import { LeadService } from "../src/services/LeadService.js";
import { LeadServiceProxy } from "../src/services/LeadServiceProxy.js";
import { EventEmitter, Observer } from "../src/services/Observer.js";
import { UserService } from "../src/services/UserService.js";

function createMockStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

class RecordingObserver extends Observer {
  constructor() {
    super();
    this.events = [];
  }

  update(event, data) {
    this.events.push({ event, data });
  }
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Builder Pattern tests
test("Builder builds a valid Lead with initial frozen HistoryEntry", () => {
  const userService = new UserService(new EventEmitter());
  const sarah = userService.getUserById("setter-1");
  const alex = userService.getUserById("closer-1");

  const lead = new LeadBuilder("Liam Mercer", "+1 555 204 8891", sarah.id, alex.id)
    .setEmail("liam@example.com")
    .setServiceInterest("Cloud Audit")
    .setAppointment("2026-12-10", "10:30")
    .setInitialNote("Confirmed budget", sarah)
    .build();

  assert.match(lead.id, /^LF-/);
  assert.equal(lead.status, LeadStatus.PENDING);
  assert.equal(lead.history.length, 1);
  assert.equal(lead.history[0].actionType, "created");
  assert.equal(lead.history[0].toStatus, LeadStatus.PENDING);
  assert.equal(Object.isFrozen(lead.history[0]), true);
});

test("Builder rejects invalid inputs once in build()", () => {
  assert.throws(
    () =>
      new LeadBuilder("A", "+1 555 204 8891", "setter-1", "closer-1")
        .setAppointment("2026-12-10", "10:30")
        .build(),
    /Customer name/
  );
  assert.throws(
    () =>
      new LeadBuilder("Liam Mercer", "123", "setter-1", "closer-1")
        .setAppointment("2026-12-10", "10:30")
        .build(),
    /Phone number/
  );
  assert.throws(
    () => new LeadBuilder("Liam Mercer", "+1 555 204 8891", "setter-1", "closer-1").build(),
    /Appointment date and time/
  );
});

// 2. Factory Method Pattern tests
test("Factory Method creates repositories and seeds empty storage once", () => {
  const userService = new UserService(new EventEmitter());
  const seedLeads = createSeedLeads(userService);

  const memCreator = new InMemoryRepositoryCreator();
  const memRepo = memCreator.initializeRepository(seedLeads);
  assert.equal(memRepo instanceof ILeadRepository, true);
  assert.equal(memRepo.getAll().length, 5);

  const mockStorage = createMockStorage();
  const lsCreator = new LocalStorageRepositoryCreator("test_leads", mockStorage);
  const lsRepo1 = lsCreator.initializeRepository(seedLeads);
  assert.equal(lsRepo1 instanceof ILeadRepository, true);
  assert.equal(lsRepo1.getAll().length, 5);

  // Calling initializeRepository again on non-empty storage must not duplicate leads
  const lsRepo2 = lsCreator.initializeRepository(seedLeads);
  assert.equal(lsRepo2.getAll().length, 5);
});

// 3. Protection Proxy Pattern tests
test("Protection Proxy enforces role and ownership rules", () => {
  const emitter = new EventEmitter();
  const userService = new UserService(emitter);
  const repo = new InMemoryRepositoryCreator().createRepository();
  const realService = new LeadService(repo, userService, emitter);
  const proxy = new LeadServiceProxy(realService, userService);

  const sarah = userService.getUserById("setter-1");
  const alex = userService.getUserById("closer-1");
  const jordan = userService.getUserById("closer-2");

  // Closer cannot create appointments
  assert.throws(
    () =>
      proxy.createAppointment(
        {
          customerName: "Blocked Lead",
          phoneNumber: "555-111-2222",
          appointmentDate: "2026-12-10",
          appointmentTime: "09:00",
          closerId: alex.id,
        },
        alex
      ),
    /only Appointment Setters/
  );

  // Setter can create appointment assigned to Alex
  const created = proxy.createAppointment(
    {
      customerName: "Valid Lead",
      phoneNumber: "555-111-2222",
      appointmentDate: "2026-12-10",
      appointmentTime: "09:00",
      closerId: alex.id,
      note: "Ready for demo",
    },
    sarah
  );

  // Setter cannot update outcome
  assert.throws(
    () => proxy.updateLeadOutcome(created.id, LeadStatus.WON, "Attempt", sarah),
    /only Closers/
  );

  // Unassigned closer (Jordan) cannot update Alex's lead
  assert.throws(
    () => proxy.updateLeadOutcome(created.id, LeadStatus.WON, "Wrong owner", jordan),
    /assigned to you/
  );

  // Assigned closer (Alex) succeeds
  const updated = proxy.updateLeadOutcome(created.id, LeadStatus.WON, "Signed contract", alex);
  assert.equal(updated.status, LeadStatus.WON);
});

// 4. Observer Pattern tests
test("Observer notifies subscribers and stops after removeObserver", () => {
  const emitter = new EventEmitter();
  const obs1 = new RecordingObserver();
  const obs2 = new RecordingObserver();

  emitter.addObserver(obs1);
  emitter.addObserver(obs2);

  const userService = new UserService(emitter);
  userService.setActiveUser("closer-1");

  assert.equal(obs1.events.length, 1);
  assert.equal(obs1.events[0].event, "user:switched");
  assert.equal(obs2.events.length, 1);

  emitter.removeObserver(obs2);
  userService.setActiveUser("setter-1");

  assert.equal(obs1.events.length, 2);
  assert.equal(obs2.events.length, 1);
});

// 5. End-to-End Part 1 Scenarios 1-3
test("End-to-End Scenarios 1-3: Setter creates -> Closer closes WON -> Setter inspects audit trail", () => {
  const emitter = new EventEmitter();
  const observer = new RecordingObserver();
  emitter.addObserver(observer);

  const userService = new UserService(emitter);
  const mockStorage = createMockStorage();
  const repo = new LocalStorageRepositoryCreator("e2e_leads", mockStorage).initializeRepository();
  const proxy = new LeadServiceProxy(new LeadService(repo, userService, emitter), userService);

  const sarah = userService.getUserById("setter-1");
  const alex = userService.getUserById("closer-1");

  // Scenario 1: Setter creates appointment
  const created = proxy.createAppointment(
    {
      customerName: "Sophia Grant",
      phoneNumber: "+1 555 888 7766",
      email: "sophia@grant.co",
      serviceInterest: "Annual Enterprise License",
      appointmentDate: "2026-12-12",
      appointmentTime: "15:00",
      closerId: alex.id,
      note: "Qualified director of operations",
    },
    sarah
  );
  assert.equal(created.status, LeadStatus.PENDING);

  // Scenario 2: Assigned Closer records WON outcome
  proxy.updateLeadOutcome(
    created.id,
    LeadStatus.WON,
    "Closed 2-year agreement during consultation",
    alex
  );

  // Scenario 3: Setter inspects reconstituted immutable audit trail
  const setterLeads = proxy.getLeadsBySetter(sarah.id);
  const inspected = setterLeads.find((l) => l.id === created.id);
  assert.ok(inspected);
  assert.equal(inspected.status, LeadStatus.WON);
  assert.equal(inspected.history.length, 2);
  assert.equal(inspected.history[0].toStatus, LeadStatus.PENDING);
  assert.equal(inspected.history[1].fromStatus, LeadStatus.PENDING);
  assert.equal(inspected.history[1].toStatus, LeadStatus.WON);
  assert.equal(inspected.history[1].note, "Closed 2-year agreement during consultation");
  assert.deepEqual(
    observer.events.map((e) => e.event),
    ["lead:created", "lead:updated"]
  );
});

console.log(`\nAll ${passed} tests passed!`);
