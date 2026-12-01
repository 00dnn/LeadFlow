# LeadFlow — Lead & Appointment Management System

---

## 1. Project Overview & Scope

**LeadFlow** is a role-oriented lead and appointment management web application built for **SWEN-383: Software Design Principles and Patterns** (RIT Kosovo · Fall 2026). It models the collaborative sales pipeline between **Appointment Setters** (who qualify prospects, schedule discovery consultations, and assign closers) and **Sales Closers** (who conduct consultations, advance deal stages, and record immutable audit notes).

```
┌─────────────────────────────────┐                             ┌─────────────────────────────────┐
│       Appointment Setter        │      1. Qualify & Assign    │             Closer              │
│   (Sarah Jenkins / Maya Patel)  │ ──────────────────────────> │   (Alex Rivera / Jordan Blake)  │
│ • Intakes prospect data         │                             │ • Conducts consultation         │
│ • Schedules appointments        │ <────────────────────────── │ • Advances deal status          │
│ • Inspects read-only audit log  │     2. Immutable Outcomes   │ • Records consultation notes    │
└─────────────────────────────────┘                             └─────────────────────────────────┘
```

### Project Milestones
- **Part 1 (Completed):** System Architecture, Object-Oriented Analysis & Design (OOAD), Structural Class Diagram, Behavioral Sequence Diagrams, and Design Risk Analysis ([`PDF/SWEN383_P1_Marimangat.pdf`](./PDF/SWEN383_P1_Marimangat.pdf)).
- **Part 2 (Completed):** Zero-dependency Vanilla ES6+ JavaScript, HTML5, and CSS3 implementation, automated Node.js verification suite, refined UML diagrams matching the codebase, and final design report ([`PDF/SWEN383_P2_Marimangat.pdf`](./PDF/SWEN383_P2_Marimangat.pdf)).

---

## 2. Getting Started

LeadFlow has **zero external npm dependencies** and no build step. It runs natively on Node.js (`type: "module"`) and in any modern browser.

### Run the Application
```bash
npm start
# or
node server.js
```
Open **http://localhost:3000** in your browser.

### Run Automated Tests
```bash
npm test
# or
node tests/run-tests.js
```

### Demo Presentation Flow
1. Start as **Sarah Jenkins (`SETTER`)**, click **New appointment**, enter prospect details, and assign the appointment to **Alex Rivera**.
2. Use **Switch account** in the header to switch to **Alex Rivera (`CLOSER`)**, open **View Details** on the lead, change status to `WON`, add consultation notes, and save.
3. Switch back to **Sarah Jenkins (`SETTER`)** and click **View Details** to inspect the chronological, read-only immutable audit trail (`Pending -> Won`).

---

## 3. System Architecture

The application is structured across four decoupled layers wired together via constructor **Dependency Injection** in [`src/main.js`](./src/main.js):

```
┌─────────────────────────────────────────────────────────────────────────┐
│                 PRESENTATION LAYER (index.html, styles.css)             │
│   ├── AppController            (Shell bootstrapping, account switcher)  │
│   ├── DashboardController      (Role-scoped KPIs, filtering, table)     │
│   ├── ModalController          (Intake modal & role-guarded audit view) │
│   └── ToastObserver            (Transient event/error notifications)    │
└──────────────┬───────────────────────────────────────────▲──────────────┘
               │ Calls ILeadService                        │ Observer.update()
               ▼                                           │
┌─────────────────────────────────────────────────────────────────────────┐
│                             SERVICE LAYER                               │
│   ├── ILeadService             (Abstract Subject Contract)              │
│   ├── LeadServiceProxy         (Protection Proxy: role & owner guards)  │
│   ├── LeadService              (RealSubject: lifecycle & metrics)       │
│   ├── UserService              (Demo team directory & active session)   │
│   └── EventEmitter / Observer  (Publish-subscribe event bus)            │
└──────────────┬──────────────────────────────────────────────────────────┘
               │ Persists via ILeadRepository (DIP)
               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      REPOSITORY LAYER (Factory Method)                  │
│   ├── RepositoryCreator        (Abstract Creator + seed-if-empty flow)  │
│   ├── LocalStorageRepositoryCreator / LocalStorageLeadRepository        │
│   └── InMemoryRepositoryCreator     / InMemoryLeadRepository            │
└──────────────┬──────────────────────────────────────────────────────────┘
               │ Reconstitutes / Serializes
               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           DOMAIN MODEL LAYER                            │
│   ├── LeadBuilder              (Builder: fluent intake & validation)    │
│   ├── Lead                     (Aggregate Root: transitions & notes)    │
│   ├── HistoryEntry             (Object.freeze immutable audit record)   │
│   ├── User                     (isSetter() / isCloser() capabilities)   │
│   └── LeadStatus               (Frozen status enum + display labels)    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Applied Design Patterns & Principles

### 4.1 Gang of Four (GoF) Design Patterns

1. **Builder (Simple Form) — [`LeadBuilder`](./src/models/LeadBuilder.js)**  
   Replaces a 14-argument telescoping constructor on `Lead`. Accepts the 4 required fields (`customerName`, `phoneNumber`, `setterId`, `closerId`), collects optional fields via fluent methods (`.setEmail()`, `.setServiceInterest()`, `.setAppointment()`, `.setInitialNote()`), and validates all invariants once inside `.build()` before creating the `Lead` and its initial frozen `HistoryEntry`.

2. **Factory Method — [`RepositoryCreator`](./src/repositories/RepositoryCreator.js), [`ILeadRepository`](./src/repositories/ILeadRepository.js)**  
   `RepositoryCreator.initializeRepository(seedLeads)` defines the shared seed-if-empty initialization workflow and delegates concrete instantiation (`createRepository()`) to subclasses: [`LocalStorageRepositoryCreator`](./src/repositories/RepositoryCreator.js) (browser persistence) and [`InMemoryRepositoryCreator`](./src/repositories/RepositoryCreator.js) (isolated unit tests). Directly mitigates **Part 1 Risk 2 (Hard-Wired Storage Coupling & DIP)**.

3. **Protection Proxy — [`ILeadService`](./src/services/ILeadService.js), [`LeadServiceProxy`](./src/services/LeadServiceProxy.js), [`LeadService`](./src/services/LeadService.js)**  
   Both `LeadService` (`RealSubject`) and `LeadServiceProxy` (`Proxy`) share the `ILeadService` contract. `LeadServiceProxy` enforces role and ownership security gates (`setter.isSetter()`, valid `closerId`, `closer.isCloser()`, and `lead.closerId === closer.id`) before forwarding write operations to `LeadService`. Directly mitigates **Part 1 Risk 3 ("God Objects" & Service Class Bloat)**.

4. **Observer — [`Observer` & `EventEmitter`](./src/services/Observer.js), [`src/controllers/`](./src/controllers/)**  
   `EventEmitter` (`Subject`) validates and notifies registered `Observer` subscribers (`DashboardController`, `ModalController`, `AppController`, `ToastObserver`) via `update(event, data)` on `"lead:created"`, `"lead:updated"`, `"user:switched"`, and `"leads:reset"`. Directly mitigates **Part 1 Risk 1 ("Bloated UI" & Tight Coupling)**.

### 4.2 SOLID & GRASP Compliance
- **Single Responsibility (SRP):** `LeadServiceProxy` owns authorization, `LeadBuilder` owns validation/assembly, `LeadService` owns lead lifecycle/metrics, `UserService` owns user directory/session, and repositories own serialization.
- **Open/Closed (OCP):** New storage backends (`IndexedDB`, REST API) or new UI observers can be added by extending `RepositoryCreator`/`ILeadRepository` or `Observer` without modifying existing services or controllers.
- **Dependency Inversion (DIP) & Injection:** Controllers depend on `ILeadService`, `LeadService` depends on `ILeadRepository`, and single instances are injected in [`src/main.js`](./src/main.js) instead of using global Singletons.
- **GRASP Information Expert & Creator:** `Lead` owns `updateStatus()` and `addNote()`, creating immutable `HistoryEntry` instances (`Object.freeze(this)`).

---

## 5. UML Diagrams (Refined for Part 2)

All UML sources and rendered SVGs live in [`ProjectDesign/`](./ProjectDesign/):

| Deliverable | PlantUML Source | Rendered Vector SVG | Notes |
| :--- | :--- | :--- | :--- |
| **Structural Class Diagram** | [`LFlow_Structural_Diagram.puml`](./ProjectDesign/Class%20Diagram/LFlow_Structural_Diagram.puml) | [`LFlow_Structural_Diagram.svg`](./ProjectDesign/Class%20Diagram/LFlow_Structural_Diagram.svg) | Updated & decluttered 4-layer architecture matching Part 2 code |
| **Scenario 1: Appointment Creation** | [`LFlow_Seq_1_Appointment_Creation.puml`](./ProjectDesign/Sequence%20Diagrams/LFlow_Seq_1_Appointment_Creation.puml) | [`LFlow_Seq_1_Appointment_Creation.svg`](./ProjectDesign/Sequence%20Diagrams/LFlow_Seq_1_Appointment_Creation.svg) | Updated for `LeadServiceProxy`, `LeadBuilder`, and `ToastObserver` |
| **Scenario 2: Closer Outcome** | [`LFlow_Seq_2_Closer_Outcome.puml`](./ProjectDesign/Sequence%20Diagrams/LFlow_Seq_2_Closer_Outcome.puml) | [`LFlow_Seq_2_Closer_Outcome.svg`](./ProjectDesign/Sequence%20Diagrams/LFlow_Seq_2_Closer_Outcome.svg) | Updated for Protection Proxy gate, frozen `HistoryEntry`, and Observer refresh |
| **Scenario 3: Audit Inspection** | [`LFlow_Seq_3_Audit_Inspection.puml`](./ProjectDesign/Sequence%20Diagrams/LFlow_Seq_3_Audit_Inspection.puml) | [`LFlow_Seq_3_Audit_Inspection.svg`](./ProjectDesign/Sequence%20Diagrams/LFlow_Seq_3_Audit_Inspection.svg) | Updated for `LeadServiceProxy.getLeadById()` & read-only Setter guard |
| **Master Sequence Diagram** | [`LFlow_Sequence_Diagram.puml`](./ProjectDesign/Sequence%20Diagrams/LFlow_Sequence_Diagram.puml) | [`LFlow_Sequence_Diagram.svg`](./ProjectDesign/Sequence%20Diagrams/LFlow_Sequence_Diagram.svg) | Part 1 end-to-end overview |

![LeadFlow Structural Class Diagram](./ProjectDesign/Class%20Diagram/LFlow_Structural_Diagram.svg)

---

## 6. Domain Rules, Roles & Lead Lifecycle

### Role & Permission Matrix

| Capability / Action | Appointment Setter | Closer |
| :--- | :---: | :---: |
| Schedule new prospect appointments | Yes | No |
| Assign appointments to Closers | Yes | No |
| View pipeline leads | Own submitted leads | Assigned leads |
| Conduct consultations & advance status | No | Yes (assigned leads only) |
| Append consultation notes & outcome logs | No | Yes (assigned leads only) |
| Review immutable audit timeline | Yes (read-only) | Yes |

### Lead Status Lifecycle (`LeadStatus`)
`PENDING` → `CONTACTED` → `INTERESTED` / `FOLLOW_UP_REQUIRED` / `NO_ANSWER` → `WON` / `LOST`

---

## 7. Automated Testing ([`tests/run-tests.js`](./tests/run-tests.js))

Running `node tests/run-tests.js` executes 6 automated tests using Node's built-in `node:assert/strict`:
1. **Builder:** Builds valid `Lead` with initial frozen `HistoryEntry`.
2. **Builder Validation:** Rejects invalid customer name, phone number, or missing appointment date/time.
3. **Factory Method:** Verifies `InMemoryRepositoryCreator` and `LocalStorageRepositoryCreator` satisfy `ILeadRepository` and seed empty storage once without duplication.
4. **Protection Proxy:** Enforces Setter-only appointment creation, Closer-only outcome updates, and assigned-Closer ownership checks.
5. **Observer:** Notifies multiple `Observer` instances and stops notifying after `removeObserver()`.
6. **End-to-End Scenarios 1–3:** Setter creates appointment → Closer updates status `PENDING` → `WON` → Setter inspects reconstituted immutable audit trail.

---

## 8. Project Structure

```
LeadFlow/
├── README.md
├── package.json
├── server.js                                      # Zero-dependency Node.js static server
├── index.html                                     # Semantic HTML5 UI & modals
├── styles.css                                     # Editorial paper/ink stylesheet
├── PDF/
│   ├── SWEN383_P1_Marimangat.pdf                  # Part 1 architecture report
│   └── SWEN383_P2_Marimangat.pdf                  # Part 2 final report
├── ProjectDesign/
│   ├── Class Diagram/
│   │   ├── LFlow_Structural_Diagram.puml
│   │   └── LFlow_Structural_Diagram.svg
│   └── Sequence Diagrams/
│       ├── LFlow_Seq_1_Appointment_Creation.puml/.svg
│       ├── LFlow_Seq_2_Closer_Outcome.puml/.svg
│       ├── LFlow_Seq_3_Audit_Inspection.puml/.svg
│       └── LFlow_Sequence_Diagram.puml/.svg
├── src/
│   ├── main.js                                    # Composition root (DI + Observer wiring)
│   ├── data/
│   │   └── seedLeads.js                           # Demo pipeline seed data
│   ├── models/
│   │   ├── HistoryEntry.js                        # Frozen immutable audit entry
│   │   ├── Lead.js                                # Lead aggregate root
│   │   ├── LeadBuilder.js                         # Builder pattern
│   │   ├── LeadStatus.js                          # Status enum & labels
│   │   └── User.js                                # User model & role helpers
│   ├── repositories/
│   │   ├── ILeadRepository.js                     # Abstract Product (DIP)
│   │   ├── LocalStorageLeadRepository.js          # ConcreteProduct (browser storage)
│   │   ├── InMemoryLeadRepository.js              # ConcreteProduct (in-memory/testing)
│   │   └── RepositoryCreator.js                   # Factory Method Creator & ConcreteCreators
│   ├── services/
│   │   ├── ILeadService.js                        # Subject contract for Proxy
│   │   ├── LeadService.js                         # RealSubject business service
│   │   ├── LeadServiceProxy.js                    # Protection Proxy (role & ownership checks)
│   │   ├── Observer.js                            # Observer base class & EventEmitter Subject
│   │   └── UserService.js                         # Team directory & active user state
│   └── controllers/
│       ├── AppController.js                       # Shell lifecycle & account switcher
│       ├── DashboardController.js                 # KPIs, filtering & leads table
│       ├── ModalController.js                     # Appointment & audit timeline modals
│       └── ToastObserver.js                       # Toast notification ConcreteObserver
└── tests/
    └── run-tests.js                               # Automated Node test suite
```

---

## 9. Academic Attribution

- **Project:** LeadFlow — Lead & Appointment Management System
- **Course:** SWEN-383 · Software Design Principles and Patterns (RIT Kosovo · Fall 2026)
- **Professor:** Valon Raca
- **Team Marimangat:** Donat Bojaj · Aron Gorani · Abdelaziz Dabab · Vlerton Bytyqi
- **Repository:** [https://github.com/00dnn/LeadFlow](https://github.com/00dnn/LeadFlow)
