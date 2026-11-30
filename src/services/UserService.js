import { User } from "../models/User.js";

/**
 * Manages the sales team directory and active demo session context.
 */
export class UserService {
  constructor(eventEmitter) {
    this.eventEmitter = eventEmitter;
    this.demoUsers = [
      new User({
        id: "setter-1",
        name: "Sarah Jenkins",
        role: "setter",
        email: "sarah.jenkins@leadflow.io",
        avatar: "SJ",
      }),
      new User({
        id: "setter-2",
        name: "Maya Patel",
        role: "setter",
        email: "maya.patel@leadflow.io",
        avatar: "MP",
      }),
      new User({
        id: "closer-1",
        name: "Alex Rivera",
        role: "closer",
        email: "alex.rivera@leadflow.io",
        avatar: "AR",
      }),
      new User({
        id: "closer-2",
        name: "Jordan Blake",
        role: "closer",
        email: "jordan.blake@leadflow.io",
        avatar: "JB",
      }),
    ];
    this.activeUser = this.demoUsers[0];
  }

  getAllUsers() {
    return [...this.demoUsers];
  }

  getClosers() {
    return this.demoUsers.filter((user) => user.isCloser());
  }

  getSetters() {
    return this.demoUsers.filter((user) => user.isSetter());
  }

  getUserById(id) {
    return this.demoUsers.find((user) => user.id === id) || null;
  }

  getActiveUser() {
    return this.activeUser;
  }

  setActiveUser(userId) {
    const user = this.getUserById(userId);
    if (!user) {
      throw new Error(`User not found: ${userId}`);
    }
    this.activeUser = user;
    if (this.eventEmitter) {
      this.eventEmitter.notifyObservers("user:switched", user);
    }
    return user;
  }
}
