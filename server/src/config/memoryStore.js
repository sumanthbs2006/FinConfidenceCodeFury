/**
 * FinConfidence In-Memory Database Store
 * Seamlessly provides persistence when MongoDB is not running locally.
 */

class MemoryCollection {
  constructor(name) {
    this.name = name;
    this.items = [];
  }

  async find(filter = {}) {
    return this.items.filter((item) => {
      for (const key of Object.keys(filter)) {
        if (item[key] !== filter[key]) return false;
      }
      return true;
    });
  }

  async findOne(filter = {}) {
    const list = await this.find(filter);
    return list[0] || null;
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
    let doc = await this.findOne(filter);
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
      }
      doc.updatedAt = new Date();
      return doc;
    }
    return null;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const doc = this.items.find((i) => i._id === id || i.id === id);
    if (doc && update.$set) {
      Object.assign(doc, update.$set);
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
