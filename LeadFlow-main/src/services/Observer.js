/**
 * DESIGN PATTERN #3: OBSERVER (Behavioral) - Observer Abstract Class
 * Every subscriber implements update(event, data) to react to Subject state changes.
 */
export class Observer {
  update(_event, _data) {
    throw new Error("override me");
  }
}

/**
 * DESIGN PATTERN #3: OBSERVER (Behavioral) - Subject (EventEmitter)
 * Keeps a list of Observer instances and notifies all of them when domain events occur.
 */
export class EventEmitter {
  constructor() {
    this.observers = [];
  }

  addObserver(observer) {
    if (observer && !this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  removeObserver(observer) {
    this.observers = this.observers.filter((item) => item !== observer);
  }

  notifyObservers(event, data = null) {
    for (const observer of this.observers) {
      observer.update(event, data);
    }
  }

  clear() {
    this.observers = [];
  }
}
