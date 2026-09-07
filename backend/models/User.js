import mongoose from 'mongoose';
import { createMemoryModel } from '../config/memoryDb.js';
import { getIsMongoConnected } from '../config/db.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['owner', 'customer'], default: 'customer' },
    address: { type: String, default: '' },
    city: { type: String, default: 'Puliampatti' },
    pincode: { type: String, default: '638459' },
    language: { type: String, default: 'ta' }
  },
  { timestamps: true }
);

const MongoUser = mongoose.model('User', userSchema);
const MemoryUser = createMemoryModel('users');

export const UserModel = {
  find: (query) => getIsMongoConnected() ? MongoUser.find(query) : MemoryUser.find(query),
  findById: (id) => getIsMongoConnected() ? MongoUser.findById(id) : MemoryUser.findById(id),
  findOne: (query) => getIsMongoConnected() ? MongoUser.findOne(query) : MemoryUser.findOne(query),
  create: (data) => getIsMongoConnected() ? MongoUser.create(data) : MemoryUser.create(data),
  findByIdAndUpdate: (id, update, opts) => getIsMongoConnected() ? MongoUser.findByIdAndUpdate(id, update, opts) : MemoryUser.findByIdAndUpdate(id, update, opts),
  findByIdAndDelete: (id) => getIsMongoConnected() ? MongoUser.findByIdAndDelete(id) : MemoryUser.findByIdAndDelete(id),
  countDocuments: (query) => getIsMongoConnected() ? MongoUser.countDocuments(query) : MemoryUser.countDocuments(query)
};
