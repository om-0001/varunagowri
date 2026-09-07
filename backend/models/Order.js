import mongoose from 'mongoose';
import { createMemoryModel } from '../config/memoryDb.js';
import { getIsMongoConnected } from '../config/db.js';

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  nameTamil: { type: String, required: true },
  variantId: { type: String },
  packSize: { type: Number },
  unit: { type: String, required: true },
  price: { type: Number, required: true }, // price snapshot
  priceAtPurchase: { type: Number },
  quantity: { type: Number, required: true, min: 1 },
  subtotal: { type: Number, required: true },
  image: { type: String }
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customerId: { type: String, required: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    pickupDate: { type: String, required: true },
    pickupTime: { type: String, required: true },
    note: { type: String, default: '' },
    status: {
      type: String,
      enum: ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'COLLECTED', 'REJECTED'],
      default: 'PLACED'
    }
  },
  { timestamps: true }
);

const MongoOrder = mongoose.model('Order', orderSchema);
const MemoryOrder = createMemoryModel('orders');

export const OrderModel = {
  find: (query) => getIsMongoConnected() ? MongoOrder.find(query) : MemoryOrder.find(query),
  findById: (id) => getIsMongoConnected() ? MongoOrder.findById(id) : MemoryOrder.findById(id),
  findOne: (query) => getIsMongoConnected() ? MongoOrder.findOne(query) : MemoryOrder.findOne(query),
  create: (data) => getIsMongoConnected() ? MongoOrder.create(data) : MemoryOrder.create(data),
  findByIdAndUpdate: (id, update, opts) => getIsMongoConnected() ? MongoOrder.findByIdAndUpdate(id, update, opts) : MemoryOrder.findByIdAndUpdate(id, update, opts),
  findByIdAndDelete: (id) => getIsMongoConnected() ? MongoOrder.findByIdAndDelete(id) : MemoryOrder.findByIdAndDelete(id),
  countDocuments: (query) => getIsMongoConnected() ? MongoOrder.countDocuments(query) : MemoryOrder.countDocuments(query),
  deleteMany: () => getIsMongoConnected() ? MongoOrder.deleteMany({}) : MemoryOrder.deleteMany()
};
