import { AppController } from "./controllers/AppController.js";
import { DashboardController } from "./controllers/DashboardController.js";
import { ModalController } from "./controllers/ModalController.js";
import { ToastObserver } from "./controllers/ToastObserver.js";
import { createSeedLeads } from "./data/seedLeads.js";
import { LocalStorageRepositoryCreator } from "./repositories/RepositoryCreator.js";
import { LeadService } from "./services/LeadService.js";
import { LeadServiceProxy } from "./services/LeadServiceProxy.js";
import { EventEmitter } from "./services/Observer.js";
import { UserService } from "./services/UserService.js";

// .. Composition Root: wires Observer, Factory Method, Builder (in LeadService), and Protection Proxy.
const eventEmitter = new EventEmitter();
const userService = new UserService(eventEmitter);

const repositoryCreator = new LocalStorageRepositoryCreator("leadflow_leads");
const leadRepository = repositoryCreator.initializeRepository(createSeedLeads(userService));

const realLeadService = new LeadService(leadRepository, userService, eventEmitter);
const leadService = new LeadServiceProxy(realLeadService, userService);

const toastObserver = new ToastObserver(document.getElementById("toast-container"));
const modalController = new ModalController(leadService, userService, toastObserver);
const dashboardController = new DashboardController(leadService, userService, (leadId) => {
  modalController.openLeadDetails(leadId);
});
const appController = new AppController(
  leadService,
  userService,
  dashboardController,
  modalController,
  createSeedLeads
);

eventEmitter.addObserver(dashboardController);
eventEmitter.addObserver(modalController);
eventEmitter.addObserver(toastObserver);
eventEmitter.addObserver(appController);

appController.init();
