export class DaysList {
  #values;

  constructor() {
    this.#values = [];
  }

  readValues() {
    return this.#values;
  }

  setValues(value) {
    this.#values = value;
  }
}
