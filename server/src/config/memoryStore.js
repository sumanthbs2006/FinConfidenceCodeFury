/**
 * FinConfidence In-Memory Database Store with Flexible ID Matching & Chainable Query Support
 */

class MemoryQuery {
  constructor(itemsPromise) {
    this.promise = Promise.resolve(itemsPromise);
    this.sortCriteria = null;
    this.limitCount = null;
  }

  sort(criteria) {
    this.sortCriteria = criteria;
    return this;
  }

  limit(n) {
    this.limitCount = n;
    return this;
  }

  async exec() {
    let items = await this.promise;
    items = [...items];

    if (this.sortCriteria && typeof this.sortCriteria === 'object') {
      const entries = Object.entries(this.sortCriteria);
      if (entries.length > 0) {
        const [field, direction] = entries[0];
        const dir = direction === 'asc' || direction === 1 ? 1 : -1;
        items.sort((a, b) => {
          const valA = a[field];
          const valB = b[field];
          if (valA === undefined) return 1;
          if (valB === undefined) return -1;
          if (valA < valB) return -1 * dir;
          if (valA > valB) return 1 * dir;
          return 0;
        });
      }
    }

    if (typeof this.limitCount === 'number') {
      items = items.slice(0, this.limitCount);
    }

    return items;
  }

  // Thenable so `await Query` works directly
  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }

  catch(reject) {
    return this.exec().catch(reject);
  }
}

const matchItem = (item, filter = {}) => {
  for (const key of Object.keys(filter)) {
    if (key === '_id' || key === 'id') {
      const itemId = item._id || item.id;
      if (String(itemId) !== String(filter[key])) return false;
    } else if (item[key] !== filter[key]) {
      return false;
    }
  }
  return true;
};

class MemoryCollection {
  constructor(name) {
    this.name = name;
    this.items = [];
  }

  find(filter = {}) {
    const matched = this.items.filter((item) => matchItem(item, filter));
    return new MemoryQuery(matched);
  }

  findOne(filter = {}) {
    const matched = this.items.find((item) => matchItem(item, filter));
    return new MemoryQuery(matched ? [matched] : []).then((list) => list[0] || null);
  }

  async create(doc) {
    const newDoc = {
      _id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...doc,
    };
    this.items.push(newDoc);
    return newDoc;
  }

  async insertMany(docs = []) {
    const created = docs.map((doc) => ({
      _id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...doc,
    }));
    this.items.push(...created);
    return created;
  }

  async findOneAndUpdate(filter, update, options = {}) {
    let doc = this.items.find((item) => matchItem(item, filter));

    // Fallback: If not found by uid, match by _id directly
    if (!doc && (filter._id || filter.id)) {
      const idToFind = filter._id || filter.id;
      doc = this.items.find((item) => String(item._id || item.id) === String(idToFind));
    }

    if (!doc && options.upsert) {
      const initial = {
        _id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...filter,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      if (update.$set) {
        Object.assign(initial, update.$set);
      }
      if (update.$setOnInsert) {
        Object.assign(initial, update.$setOnInsert);
      }
      this.items.push(initial);
      return initial;
    }

    if (doc) {
      if (update.$set) {
        Object.assign(doc, update.$set);
      } else {
        Object.assign(doc, update);
      }
      doc.updatedAt = new Date();
      return doc;
    }
    return null;
  }

  async findOneAndDelete(filter = {}) {
    let idx = this.items.findIndex((item) => matchItem(item, filter));
    if (idx === -1 && (filter._id || filter.id)) {
      const idToFind = filter._id || filter.id;
      idx = this.items.findIndex((item) => String(item._id || item.id) === String(idToFind));
    }
    if (idx !== -1) {
      return this.items.splice(idx, 1)[0];
    }
    return null;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    return this.findOneAndUpdate({ _id: id }, update, options);
  }

  async findByIdAndDelete(id) {
    return this.findOneAndDelete({ _id: id });
  }

  async deleteMany(filter = {}) {
    const initialCount = this.items.length;
    this.items = this.items.filter((item) => !matchItem(item, filter));
    return { deletedCount: initialCount - this.items.length };
  }
}

export const memoryStore = {
  users: new MemoryCollection('users'),
  holdings: new MemoryCollection('holdings'),
  transactions: new MemoryCollection('transactions'),
  goals: new MemoryCollection('goals'),
  insights: new MemoryCollection('insights'),
};
