import mongoose from 'mongoose';
import { createMemoryModel } from '../config/memoryDb.js';
import { getIsMongoConnected } from '../config/db.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    nameTamil: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const MongoCategory = mongoose.model('Category', categorySchema);
const MemoryCategory = createMemoryModel('categories');

export const CategoryModel = {
  find: (query) => getIsMongoConnected() ? MongoCategory.find(query) : MemoryCategory.find(query),
  findById: (id) => getIsMongoConnected() ? MongoCategory.findById(id) : MemoryCategory.findById(id),
  findOne: (query) => getIsMongoConnected() ? MongoCategory.findOne(query) : MemoryCategory.findOne(query),
  create: (data) => getIsMongoConnected() ? MongoCategory.create(data) : MemoryCategory.create(data),
  findByIdAndUpdate: (id, update, opts) => getIsMongoConnected() ? MongoCategory.findByIdAndUpdate(id, update, opts) : MemoryCategory.findByIdAndUpdate(id, update, opts),
  findByIdAndDelete: (id) => getIsMongoConnected() ? MongoCategory.findByIdAndDelete(id) : MemoryCategory.findByIdAndDelete(id),
  countDocuments: (query) => getIsMongoConnected() ? MongoCategory.countDocuments(query) : MemoryCategory.countDocuments(query),
  deleteMany: () => getIsMongoConnected() ? MongoCategory.deleteMany({}) : MemoryCategory.deleteMany()
};
