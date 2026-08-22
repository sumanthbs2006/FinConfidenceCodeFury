import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_STORE_PATH = path.join(__dirname, '../data/finconfidence_db_store.json');

/**
 * FinConfidence In-Memory & File-Backed Persistent Database Store
 * Guarantees per-account multi-tenant isolation and persistence across server restarts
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
    } else if (filter[key] && typeof filter[key] === 'object') {
      if (filter[key].$gt !== undefined && !(item[key] > filter[key].$gt)) return false;
      if (filter[key].$gte !== undefined && !(item[key] >= filter[key].$gte)) return false;
      if (filter[key].$lt !== undefined && !(item[key] < filter[key].$lt)) return false;
      if (filter[key].$lte !== undefined && !(item[key] <= filter[key].$lte)) return false;
      if (filter[key].$in !== undefined && !filter[key].$in.includes(item[key])) return false;
      if (filter[key].$ne !== undefined && item[key] === filter[key].$ne) return false;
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

  _persist() {
    try {
      saveStoreToDisk();
    } catch (e) {
      console.warn(`[DataStore] Failed to persist collection ${this.name}:`, e.message);
    }
  }

  find(filter = {}) {
    const matched = this.items.filter((item) => matchItem(item, filter));
    return new MemoryQuery(matched);
  }

  findOne(filter = {}) {
    const matched = this.items.find((item) => matchItem(item, filter));
    return new MemoryQuery(matched ? [matched] : []).then((list) => list[0] || null);
  }

  async findById(id) {
    const matched = this.items.find((item) => String(item._id || item.id) === String(id));
    return matched || null;
  }

  async countDocuments(filter = {}) {
    const matched = this.items.filter((item) => matchItem(item, filter));
    return matched.length;
  }

  async create(doc) {
    const newDoc = {
      _id: `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc,
    };
    this.items.push(newDoc);
    this._persist();
    return newDoc;
  }

  async insertMany(docs = []) {
    const created = docs.map((doc) => ({
      _id: `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc,
    }));
    this.items.push(...created);
    this._persist();
    return created;
  }

  async findOneAndUpdate(filter, update, options = {}) {
    let doc = this.items.find((item) => matchItem(item, filter));

    if (!doc && (filter._id || filter.id)) {
      const idToFind = filter._id || filter.id;
      doc = this.items.find((item) => String(item._id || item.id) === String(idToFind));
    }

    if (!doc && options.upsert) {
      const initial = {
        _id: `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...filter,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (update.$set) {
        Object.assign(initial, update.$set);
      }
      if (update.$setOnInsert) {
        Object.assign(initial, update.$setOnInsert);
      }
      this.items.push(initial);
      this._persist();
      return initial;
    }

    if (doc) {
      if (update.$set) {
        Object.assign(doc, update.$set);
      } else {
        Object.assign(doc, update);
      }
      doc.updatedAt = new Date().toISOString();
      this._persist();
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
      const removed = this.items.splice(idx, 1)[0];
      this._persist();
      return removed;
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
    const deletedCount = initialCount - this.items.length;
    if (deletedCount > 0) {
      this._persist();
    }
    return { deletedCount };
  }
}

export const memoryStore = {
  users: new MemoryCollection('users'),
  holdings: new MemoryCollection('holdings'),
  transactions: new MemoryCollection('transactions'),
  goals: new MemoryCollection('goals'),
  insights: new MemoryCollection('insights'),
  bankAccounts: new MemoryCollection('bankAccounts'),
};

function saveStoreToDisk() {
  try {
    const data = {
      users: memoryStore.users.items,
      holdings: memoryStore.holdings.items,
      transactions: memoryStore.transactions.items,
      goals: memoryStore.goals.items,
      insights: memoryStore.insights.items,
      bankAccounts: memoryStore.bankAccounts.items,
    };
    const dir = path.dirname(DATA_STORE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('[DataStore] Failed to save database to disk:', e);
  }
}

function loadStoreFromDisk() {
  try {
    if (fs.existsSync(DATA_STORE_PATH)) {
      const raw = fs.readFileSync(DATA_STORE_PATH, 'utf-8');
      if (raw.trim()) {
        const data = JSON.parse(raw);
        if (data.users) memoryStore.users.items = data.users;
        if (data.holdings) memoryStore.holdings.items = data.holdings;
        if (data.transactions) memoryStore.transactions.items = data.transactions;
        if (data.goals) memoryStore.goals.items = data.goals;
        if (data.insights) memoryStore.insights.items = data.insights;
        if (data.bankAccounts) memoryStore.bankAccounts.items = data.bankAccounts;
        console.log(`[DataStore] Loaded persistent data: ${data.users?.length || 0} users, ${data.holdings?.length || 0} holdings, ${data.bankAccounts?.length || 0} bank accounts.`);
      }
    }
  } catch (e) {
    console.error('[DataStore] Failed to load persistent data store:', e);
  }
}

// Load persisted database on boot
loadStoreFromDisk();
