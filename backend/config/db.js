import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/its-data' : path.join(__dirname, '..', 'data'));
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch (err) {
  console.error('Warning: could not create data directory:', err.message);
}

// Initial state
const defaultSchema = {
  users: [],
  interviews: [],
  questions: [],
  interview_sessions: [],
  responses: [],
  reports: []
};

class JsonDb {
  constructor() {
    this.filePath = DB_FILE;
    this.data = { ...defaultSchema };
    this.init();
  }

  init() {
    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        this.data = { ...defaultSchema, ...JSON.parse(raw) };
      } catch (err) {
        console.error('Failed reading existing db.json, creating new database.', err);
        this.save();
      }
    } else {
      this.save();
    }
  }

  save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error persisting database:', err);
    }
  }

  collection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    const collectionData = this.data[name];

    return {
      find: (query = {}) => {
        return collectionData.filter(item => {
          return Object.keys(query).every(key => item[key] === query[key]);
        });
      },

      findOne: (query = {}) => {
        return collectionData.find(item => {
          return Object.keys(query).every(key => item[key] === query[key]);
        }) || null;
      },

      findById: (id) => {
        return collectionData.find(item => item.id === id || item._id === id) || null;
      },

      insertOne: (doc) => {
        const item = { ...doc };
        if (!item.id) {
          item.id = 'id_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
        }
        if (!item._id) {
          item._id = item.id;
        }
        if (!item.created_at) {
          item.created_at = new Date().toISOString();
        }
        collectionData.push(item);
        this.save();
        return item;
      },

      updateOne: (query, update) => {
        const index = collectionData.findIndex(item => {
          return Object.keys(query).every(key => item[key] === query[key]);
        });
        if (index === -1) return null;
        collectionData[index] = { ...collectionData[index], ...update, updated_at: new Date().toISOString() };
        this.save();
        return collectionData[index];
      },

      deleteOne: (query) => {
        const index = collectionData.findIndex(item => {
          return Object.keys(query).every(key => item[key] === query[key]);
        });
        if (index === -1) return false;
        collectionData.splice(index, 1);
        this.save();
        return true;
      },

      count: (query = {}) => {
        return collectionData.filter(item => {
          return Object.keys(query).every(key => item[key] === query[key]);
        }).length;
      }
    };
  }
}

export const db = new JsonDb();
