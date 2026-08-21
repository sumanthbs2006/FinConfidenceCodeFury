/**
 * FinConfidence In-Memory Database Store with Chainable Query Support
 * Provides 1:1 compatibility with Mongoose query chaining (.sort(), .limit(), etc.)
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

class MemoryCollection {
  constructor(name) {
    this.name = name;
    this.items = [];
  }

  find(filter = {}) {
    const matched = this.items.filter((item) => {
      for (const key of Object.keys(filter)) {
        if (item[key] !== filter[key]) return false;
      }
      return true;
    });
    return new MemoryQuery(matched);
  }

  findOne(filter = {}) {
    const matched = this.items.find((item) => {
      for (const key of Object.keys(filter)) {
        if (item[key] !== filter[key]) return false;
      }
      return true;
    });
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
    let doc = this.items.find((item) => {
      for (const key of Object.keys(filter)) {
        if (item[key] !== filter[key]) return false;
      }
      return true;
    });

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
    const idx = this.items.findIndex((item) => {
      for (const key of Object.keys(filter)) {
        if (item[key] !== filter[key]) return false;
      }
      return true;
    });
    if (idx !== -1) {
      return this.items.splice(idx, 1)[0];
    }
    return null;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const doc = this.items.find((i) => i._id === id || i.id === id);
    if (doc) {
      if (update.$set) {
        Object.assign(doc, update.$set);
      } else {
        Object.assign(doc, update);
      }
      doc.updatedAt = new Date();
    }
    return doc;
  }

  async findByIdAndDelete(id) {
    const idx = this.items.findIndex((i) => i._id === id || i.id === id);
    if (idx !== -1) {
      return this.items.splice(idx, 1)[0];
    }
    return null;
  }

  async deleteMany(filter = {}) {
    const initialCount = this.items.length;
    this.items = this.items.filter((item) => {
      for (const key of Object.keys(filter)) {
        if (item[key] === filter[key]) return false;
      }
      return true;
    });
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
