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
  findById: (id) => (isConnected() ? User.findById(id) : memoryStore.users.findById(id)),
  findOneAndUpdate: (filter, update, options = {}) =>
    isConnected()
      ? User.findOneAndUpdate(filter, update, options)
      : memoryStore.users.findOneAndUpdate(filter, update, options),
  findByIdAndUpdate: (id, update, options = {}) =>
    isConnected()
      ? User.findByIdAndUpdate(id, update, options)
      : memoryStore.users.findByIdAndUpdate(id, update, options),
  create: (doc) => (isConnected() ? User.create(doc) : memoryStore.users.create(doc)),
  deleteMany: (filter = {}) => (isConnected() ? User.deleteMany(filter) : memoryStore.users.deleteMany(filter)),
};

export const DBHolding = {
  find: (filter = {}) => (isConnected() ? Holding.find(filter) : memoryStore.holdings.find(filter)),
  findOne: (filter = {}) => (isConnected() ? Holding.findOne(filter) : memoryStore.holdings.findOne(filter)),
<<<<<<< HEAD
  findById: (id) => (isConnected() ? Holding.findById(id) : memoryStore.holdings.findById(id)),
=======
  findOneAndUpdate: (filter, update, options = {}) =>
    isConnected()
      ? Holding.findOneAndUpdate(filter, update, options)
      : memoryStore.holdings.findOneAndUpdate(filter, update, options),
>>>>>>> 4cbbd01d855f5f1dc705975fd8a007f673105d53
  create: (doc) => (isConnected() ? Holding.create(doc) : memoryStore.holdings.create(doc)),
  insertMany: (docs = []) => (isConnected() ? Holding.insertMany(docs) : memoryStore.holdings.insertMany(docs)),
  findOneAndUpdate: (filter, update, options = {}) =>
    isConnected()
      ? Holding.findOneAndUpdate(filter, update, options)
      : memoryStore.holdings.findOneAndUpdate(filter, update, options),
  findByIdAndUpdate: (id, update, options = {}) =>
    isConnected()
      ? Holding.findByIdAndUpdate(id, update, options)
      : memoryStore.holdings.findByIdAndUpdate(id, update, options),
  findOneAndDelete: (filter = {}) =>
    isConnected()
      ? Holding.findOneAndDelete(filter)
      : memoryStore.holdings.findOneAndDelete(filter),
  findByIdAndDelete: (id) =>
    isConnected() ? Holding.findByIdAndDelete(id) : memoryStore.holdings.findByIdAndDelete(id),
  deleteMany: (filter = {}) => (isConnected() ? Holding.deleteMany(filter) : memoryStore.holdings.deleteMany(filter)),
};

export const DBTransaction = {
  find: (filter = {}) => (isConnected() ? Transaction.find(filter) : memoryStore.transactions.find(filter)),
  findOne: (filter = {}) => (isConnected() ? Transaction.findOne(filter) : memoryStore.transactions.findOne(filter)),
  create: (doc) => (isConnected() ? Transaction.create(doc) : memoryStore.transactions.create(doc)),
  insertMany: (docs = []) => (isConnected() ? Transaction.insertMany(docs) : memoryStore.transactions.insertMany(docs)),
  deleteMany: (filter = {}) => (isConnected() ? Transaction.deleteMany(filter) : memoryStore.transactions.deleteMany(filter)),
};

export const DBGoal = {
  find: (filter = {}) => (isConnected() ? Goal.find(filter) : memoryStore.goals.find(filter)),
  findOne: (filter = {}) => (isConnected() ? Goal.findOne(filter) : memoryStore.goals.findOne(filter)),
  findById: (id) => (isConnected() ? Goal.findById(id) : memoryStore.goals.findById(id)),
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
  find: (filter = {}) => (isConnected() ? Insight.find(filter) : memoryStore.insights.find(filter)),
  findOne: (filter = {}) =>
    isConnected()
      ? Insight.findOne(filter).sort({ generatedAt: -1 })
      : memoryStore.insights.find(filter).sort({ generatedAt: -1 }).then((list) => list[0] || null),
  create: (doc) => (isConnected() ? Insight.create(doc) : memoryStore.insights.create(doc)),
  deleteMany: (filter = {}) => (isConnected() ? Insight.deleteMany(filter) : memoryStore.insights.deleteMany(filter)),
};

export const DBBankAccount = {
  find: (filter = {}) => memoryStore.bankAccounts.find(filter),
  findOne: (filter = {}) => memoryStore.bankAccounts.findOne(filter),
  findById: (id) => memoryStore.bankAccounts.findById(id),
  create: (doc) => memoryStore.bankAccounts.create(doc),
  insertMany: (docs = []) => memoryStore.bankAccounts.insertMany(docs),
  findOneAndUpdate: (filter, update, options = {}) =>
    memoryStore.bankAccounts.findOneAndUpdate(filter, update, options),
  findByIdAndUpdate: (id, update, options = {}) =>
    memoryStore.bankAccounts.findByIdAndUpdate(id, update, options),
  findOneAndDelete: (filter = {}) => memoryStore.bankAccounts.findOneAndDelete(filter),
  findByIdAndDelete: (id) => memoryStore.bankAccounts.findByIdAndDelete(id),
  deleteMany: (filter = {}) => memoryStore.bankAccounts.deleteMany(filter),
};
