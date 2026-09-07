import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '../data/db.json');

// Ensure data folder exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let dbData = {
  users: [],
  products: [],
  orders: [],
  categories: []
};

const loadDb = () => {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      dbData = JSON.parse(data);
    } catch (err) {
      console.error('Error reading memory DB file, using empty store:', err);
    }
  }
};

const saveDb = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2));
  } catch (err) {
    console.error('Error saving memory DB file:', err);
  }
};

loadDb();

export const memoryStore = {
  getCollection: (name) => dbData[name] || [],
  saveCollection: (name, items) => {
    dbData[name] = items;
    saveDb();
  },
  getData: () => dbData,
  setData: (newData) => {
    dbData = newData;
    saveDb();
  }
};

export const createMemoryModel = (collectionName) => {
  return {
    find: async (query = {}) => {
      let items = [...(dbData[collectionName] || [])];
      // Basic filtering
      if (query.category) {
        items = items.filter(i => i.category === query.category || i.category?._id === query.category);
      }
      if (query.role) {
        items = items.filter(i => i.role === query.role);
      }
      if (query.customerId) {
        items = items.filter(i => i.customerId === query.customerId);
      }
      if (query.isAvailable !== undefined) {
        items = items.filter(i => i.isAvailable === query.isAvailable);
      }
      if (query.status) {
        items = items.filter(i => i.status === query.status);
      }
      return items;
    },
    findById: async (id) => {
      const items = dbData[collectionName] || [];
      return items.find(i => String(i._id) === String(id)) || null;
    },
    findOne: async (query = {}) => {
      const items = dbData[collectionName] || [];
      return items.find(item => {
        return Object.keys(query).every(key => {
          if (key === '$or' && Array.isArray(query.$or)) {
            return query.$or.some(subQuery => {
              return Object.keys(subQuery).every(subKey => String(item[subKey]) === String(subQuery[subKey]));
            });
          }
          return String(item[key]) === String(query[key]);
        });
      }) || null;
    },
    create: async (data) => {
      const items = dbData[collectionName] || [];
      const newItem = {
        _id: data._id || 'id_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9),
        ...data,
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      items.push(newItem);
      dbData[collectionName] = items;
      saveDb();
      return newItem;
    },
    findByIdAndUpdate: async (id, updateData, options = {}) => {
      const items = dbData[collectionName] || [];
      const index = items.findIndex(i => String(i._id) === String(id));
      if (index === -1) return null;
      
      const updatedItem = {
        ...items[index],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      items[index] = updatedItem;
      dbData[collectionName] = items;
      saveDb();
      return options.new ? updatedItem : items[index];
    },
    findByIdAndDelete: async (id) => {
      const items = dbData[collectionName] || [];
      const index = items.findIndex(i => String(i._id) === String(id));
      if (index === -1) return null;
      const [deleted] = items.splice(index, 1);
      dbData[collectionName] = items;
      saveDb();
      return deleted;
    },
    countDocuments: async (query = {}) => {
      const items = await memoryStore.getCollection(collectionName);
      if (!Object.keys(query).length) return items.length;
      return items.filter(item => {
        return Object.keys(query).every(k => String(item[k]) === String(query[k]));
      }).length;
    },
    deleteMany: async () => {
      dbData[collectionName] = [];
      saveDb();
      return { acknowledged: true };
    }
  };
};
