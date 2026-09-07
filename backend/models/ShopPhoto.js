import mongoose from 'mongoose';
import { createMemoryModel } from '../config/memoryDb.js';
import { getIsMongoConnected } from '../config/db.js';

const shopPhotoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    caption: { type: String, default: '' },
    captionTamil: { type: String, default: '' },
    orderIndex: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const MongoShopPhoto = mongoose.model('ShopPhoto', shopPhotoSchema);
const MemoryShopPhoto = createMemoryModel('shop_photos');

export const ShopPhotoModel = {
  find: (query) => getIsMongoConnected() ? MongoShopPhoto.find(query) : MemoryShopPhoto.find(query),
  findById: (id) => getIsMongoConnected() ? MongoShopPhoto.findById(id) : MemoryShopPhoto.findById(id),
  findOne: (query) => getIsMongoConnected() ? MongoShopPhoto.findOne(query) : MemoryShopPhoto.findOne(query),
  create: (data) => getIsMongoConnected() ? MongoShopPhoto.create(data) : MemoryShopPhoto.create(data),
  findByIdAndUpdate: (id, update, opts) => getIsMongoConnected() ? MongoShopPhoto.findByIdAndUpdate(id, update, opts) : MemoryShopPhoto.findByIdAndUpdate(id, update, opts),
  findByIdAndDelete: (id) => getIsMongoConnected() ? MongoShopPhoto.findByIdAndDelete(id) : MemoryShopPhoto.findByIdAndDelete(id),
  countDocuments: (query) => getIsMongoConnected() ? MongoShopPhoto.countDocuments(query) : MemoryShopPhoto.countDocuments(query),
  deleteMany: () => getIsMongoConnected() ? MongoShopPhoto.deleteMany({}) : MemoryShopPhoto.deleteMany()
};
