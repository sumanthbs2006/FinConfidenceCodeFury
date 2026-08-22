import mongoose from 'mongoose';
import { User } from './User.js';
import { Holding } from './Holding.js';
import { Transaction } from './Transaction.js';
import { Goal } from './Goal.js';
import { Insight } from './Insight.js';
import { memoryStore } from '../config/memoryStore.js';

const isConnected = () => mongoose.connection.readyState === 1;

export const DBUser = {
  find: (filter = {}) => (isConnected() ? User.find(filter) : memoryStore.users.find(filter)),
  findOne: (filter = {}) => (isConnected() ? User.findOne(filter) : memoryStore.users.findOne(filter)),
  findOneAndUpdate: (filter, update, options = {}) =>
    isConnected()
      ? User.findOneAndUpdate(filter, update, options)
      : memoryStore.users.findOneAndUpdate(filter, update, options),
  create: (doc) => (isConnected() ? User.create(doc) : memoryStore.users.create(doc)),
  deleteMany: (filter = {}) => (isConnected() ? User.deleteMany(filter) : memoryStore.users.deleteMany(filter)),
};

export const DBHolding = {
  find: (filter = {}) => (isConnected() ? Holding.find(filter) : memoryStore.holdings.find(filter)),
  findOne: (filter = {}) => (isConnected() ? Holding.findOne(filter) : memoryStore.holdings.findOne(filter)),
  findOneAndUpdate: (filter, update, options = {}) =>
    isConnected()
      ? Holding.findOneAndUpdate(filter, update, options)
      : memoryStore.holdings.findOneAndUpdate(filter, update, options),
  create: (doc) => (isConnected() ? Holding.create(doc) : memoryStore.holdings.create(doc)),
  insertMany: (docs = []) => (isConnected() ? Holding.insertMany(docs) : memoryStore.holdings.insertMany(docs)),
  deleteMany: (filter = {}) => (isConnected() ? Holding.deleteMany(filter) : memoryStore.holdings.deleteMany(filter)),
};

export const DBTransaction = {
  find: (filter = {}) => (isConnected() ? Transaction.find(filter) : memoryStore.transactions.find(filter)),
  insertMany: (docs = []) => (isConnected() ? Transaction.insertMany(docs) : memoryStore.transactions.insertMany(docs)),
  deleteMany: (filter = {}) => (isConnected() ? Transaction.deleteMany(filter) : memoryStore.transactions.deleteMany(filter)),
};

export const DBGoal = {
  find: (filter = {}) => (isConnected() ? Goal.find(filter) : memoryStore.goals.find(filter)),
  findOne: (filter = {}) => (isConnected() ? Goal.findOne(filter) : memoryStore.goals.findOne(filter)),
  findById: async (id) => {
    if (isConnected()) return await Goal.findById(id);
    const list = await memoryStore.goals.find().exec();
    return list.find((g) => g._id === id || g.id === id) || null;
  },
  create: (doc) => (isConnected() ? Goal.create(doc) : memoryStore.goals.create(doc)),
  findOneAndUpdate: (filter, update, options = {}) =>
    isConnected()
      ? Goal.findOneAndUpdate(filter, update, options)
      : memoryStore.goals.findOneAndUpdate(filter, update, options),
  findByIdAndUpdate: (id, update, options = {}) =>
    isConnected()
      ? Goal.findByIdAndUpdate(id, update, options)
      : memoryStore.goals.findByIdAndUpdate(id, update, options),
  findOneAndDelete: (filter = {}) =>
    isConnected()
      ? Goal.findOneAndDelete(filter)
      : memoryStore.goals.findOneAndDelete(filter),
  findByIdAndDelete: (id) =>
    isConnected() ? Goal.findByIdAndDelete(id) : memoryStore.goals.findByIdAndDelete(id),
  deleteMany: (filter = {}) => (isConnected() ? Goal.deleteMany(filter) : memoryStore.goals.deleteMany(filter)),
};

export const DBInsight = {
  findOne: (filter = {}) =>
    isConnected()
      ? Insight.findOne(filter).sort({ generatedAt: -1 })
      : memoryStore.insights.find(filter).sort({ generatedAt: -1 }).then((list) => list[0] || null),
  create: (doc) => (isConnected() ? Insight.create(doc) : memoryStore.insights.create(doc)),
  deleteMany: (filter = {}) => (isConnected() ? Insight.deleteMany(filter) : memoryStore.insights.deleteMany(filter)),
};
