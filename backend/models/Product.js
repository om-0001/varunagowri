import mongoose from 'mongoose';
import { createMemoryModel } from '../config/memoryDb.js';
import { getIsMongoConnected } from '../config/db.js';

const variantSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  size: { type: Number, required: true },
  unit: { type: String, required: true, default: 'kg' },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, default: 0 },
  isAvailable: { type: Boolean, default: true }
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    nameTamil: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    descriptionTamil: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 }, // min variant price
    unit: { type: String, required: true, default: 'kg' },
    stock: { type: Number, required: true, default: 0 }, // sum of variant stocks
    image: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
    allowCustomSize: { type: Boolean, default: true },
    variants: [variantSchema]
  },
  { timestamps: true }
);

const MongoProduct = mongoose.model('Product', productSchema);
const MemoryProduct = createMemoryModel('products');

export const ProductModel = {
  find: (query) => getIsMongoConnected() ? MongoProduct.find(query) : MemoryProduct.find(query),
  findById: (id) => getIsMongoConnected() ? MongoProduct.findById(id) : MemoryProduct.findById(id),
  findOne: (query) => getIsMongoConnected() ? MongoProduct.findOne(query) : MemoryProduct.findOne(query),
  create: (data) => getIsMongoConnected() ? MongoProduct.create(data) : MemoryProduct.create(data),
  findByIdAndUpdate: (id, update, opts) => getIsMongoConnected() ? MongoProduct.findByIdAndUpdate(id, update, opts) : MemoryProduct.findByIdAndUpdate(id, update, opts),
  findByIdAndDelete: (id) => getIsMongoConnected() ? MongoProduct.findByIdAndDelete(id) : MemoryProduct.findByIdAndDelete(id),
  countDocuments: (query) => getIsMongoConnected() ? MongoProduct.countDocuments(query) : MemoryProduct.countDocuments(query),
  deleteMany: () => getIsMongoConnected() ? MongoProduct.deleteMany({}) : MemoryProduct.deleteMany()
};
