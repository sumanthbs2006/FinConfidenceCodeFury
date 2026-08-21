import mongoose from 'mongoose';
import { User } from './User.js';
import { Holding } from './Holding.js';
import { Transaction } from './Transaction.js';
import { Goal } from './Goal.js';
import { Insight } from './Insight.js';
import { memoryStore } from '../config/memoryStore.js';

const isConnected = () => mongoose.connection.readyState === 1;

export const DBUser = {
  find: async (filter = {}) => (isConnected() ? await User.find(filter) : await memoryStore.users.find(filter)),
  findOne: async (filter = {}) => (isConnected() ? await User.findOne(filter) : await memoryStore.users.findOne(filter)),
  findOneAndUpdate: async (filter, update, options = {}) =>
    isConnected()
      ? await User.findOneAndUpdate(filter, update, options)
      : await memoryStore.users.findOneAndUpdate(filter, update, options),
  create: async (doc) => (isConnected() ? await User.create(doc) : await memoryStore.users.create(doc)),
  deleteMany: async (filter = {}) => (isConnected() ? await User.deleteMany(filter) : await memoryStore.users.deleteMany(filter)),
};

export const DBHolding = {
  find: async (filter = {}) => (isConnected() ? await Holding.find(filter) : await memoryStore.holdings.find(filter)),
  findOne: async (filter = {}) => (isConnected() ? await Holding.findOne(filter) : await memoryStore.holdings.findOne(filter)),
  create: async (doc) => (isConnected() ? await Holding.create(doc) : await memoryStore.holdings.create(doc)),
  insertMany: async (docs = []) => (isConnected() ? await Holding.insertMany(docs) : await memoryStore.holdings.insertMany(docs)),
  deleteMany: async (filter = {}) => (isConnected() ? await Holding.deleteMany(filter) : await memoryStore.holdings.deleteMany(filter)),
};

export const DBTransaction = {
  find: async (filter = {}) => (isConnected() ? await Transaction.find(filter) : await memoryStore.transactions.find(filter)),
  insertMany: async (docs = []) => (isConnected() ? await Transaction.insertMany(docs) : await memoryStore.transactions.insertMany(docs)),
  deleteMany: async (filter = {}) => (isConnected() ? await Transaction.deleteMany(filter) : await memoryStore.transactions.deleteMany(filter)),
};

export const DBGoal = {
  find: async (filter = {}) => (isConnected() ? await Goal.find(filter) : await memoryStore.goals.find(filter)),
  findOne: async (filter = {}) => (isConnected() ? await Goal.findOne(filter) : await memoryStore.goals.findOne(filter)),
  findById: async (id) => {
    if (isConnected()) return await Goal.findById(id);
    const list = await memoryStore.goals.find();
    return list.find((g) => g._id === id || g.id === id) || null;
  },
  create: async (doc) => (isConnected() ? await Goal.create(doc) : await memoryStore.goals.create(doc)),
  findByIdAndUpdate: async (id, update, options = {}) =>
    isConnected()
      ? await Goal.findByIdAndUpdate(id, update, options)
      : await memoryStore.goals.findByIdAndUpdate(id, update, options),
  findByIdAndDelete: async (id) =>
    isConnected() ? await Goal.findByIdAndDelete(id) : await memoryStore.goals.findByIdAndDelete(id),
  deleteMany: async (filter = {}) => (isConnected() ? await Goal.deleteMany(filter) : await memoryStore.goals.deleteMany(filter)),
};

export const DBInsight = {
  findOne: async (filter = {}) => (isConnected() ? await Insight.findOne(filter).sort({ generatedAt: -1 }) : await memoryStore.insights.findOne(filter)),
  create: async (doc) => (isConnected() ? await Insight.create(doc) : await memoryStore.insights.create(doc)),
  deleteMany: async (filter = {}) => (isConnected() ? await Insight.deleteMany(filter) : await memoryStore.insights.deleteMany(filter)),
};
