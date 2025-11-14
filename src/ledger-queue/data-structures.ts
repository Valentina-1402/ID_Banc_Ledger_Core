export class MultiMap<K, T> {
  data = new Map<
    K,
    {
      item: T;
      multiplicity: number;
    }
  >();

  set(key: K, item: T) {
    const existingItem = this.data.get(key);
    if (existingItem) {
      existingItem.multiplicity += 1;
      this.data.set(key, existingItem);
    } else {
      this.data.set(key, {
        multiplicity: 1,
        item,
      });
    }
  }

  get(key: K): T | undefined {
    const value = this.data.get(key);
    if (value) {
      return value.item;
    }
  }

  update(key: K, item: T) {
    const storedItem = this.data.get(key);
    if (storedItem) {
      storedItem.item = item;
      this.data.set(key, storedItem);
    }
  }

  updateAndIncrease(key: K, item: T) {
    this.updateAndMultiply(key, item, 1);
  }

  updateAndDecrease(key: K, item: T) {
    this.updateAndMultiply(key, item, -1);
  }

  add(key: K) {
    const storedItem = this.data.get(key);
    if (storedItem) {
      storedItem.multiplicity += 1;
      this.data.set(key, storedItem);
    }
  }

  remove(key: K): T | undefined {
    const storedItem = this.data.get(key);
    if (storedItem) {
      storedItem.multiplicity -= 1;
      if (storedItem.multiplicity === 0) {
        this.data.delete(key);
      }
      return storedItem.item;
    }
  }

  private updateAndMultiply(key: K, item: T, frequency: number) {
    const existingItem = this.data.get(key);
    if (existingItem) {
      existingItem.multiplicity += frequency;
      existingItem.item = item;
      this.data.set(key, existingItem);
    }
  }
}
