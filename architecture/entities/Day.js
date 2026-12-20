import { List } from './List';

export class Day {
  #date;
  #list;

  constructor(date) {
    this.#list = new List();
    this.#date = date;
  }

  readValues() {
    return { list: this.#list.readValues(), date: this.#date };
  }
}
