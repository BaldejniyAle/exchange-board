/**
 * MongoDB Database Module
 * Handles database connection and operations
 */

import { MongoClient, Db, Collection } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;

/**
 * Interface for history record stored in database
 */
export interface HistoryRecord {
  timestamp: string; // ISO 8601 UTC string
  ip: string;
  rates: {
    USD: number | null;
    EUR: number | null;
    CNY: number | null;
  };
}

/**
 * Connects to MongoDB database
 * @param uri - MongoDB connection URI
 * @returns Database instance
 */
export async function connectToDatabase(uri: string): Promise<Db> {
  if (db) {
    return db;
  }
  
  try {
    client = new MongoClient(uri);
    await client.connect();
    
    // Extract database name from URI or use default
    const dbName = uri.split('/').pop()?.split('?')[0] || 'currencydb';
    db = client.db(dbName);
    
    // Create index on timestamp field for efficient sorting
    await db.collection('history').createIndex({ timestamp: -1 });
    
    console.log(`Connected to MongoDB database: ${dbName}`);
    return db;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }
}

/**
 * Gets the history collection
 * @returns History collection
 */
export function getHistoryCollection(): Collection<HistoryRecord> {
  if (!db) {
    throw new Error('Database not connected. Call connectToDatabase first.');
  }
  
  return db.collection<HistoryRecord>('history');
}

/**
 * Saves a history record to the database
 * @param record - History record to save
 * @returns Inserted record ID
 */
export async function saveHistoryRecord(record: HistoryRecord): Promise<string> {
  const collection = getHistoryCollection();
  const result = await collection.insertOne(record as any);
  return result.insertedId.toString();
}

/**
 * Retrieves the last N history records, sorted by timestamp descending
 * @param limit - Number of records to retrieve (default: 10)
 * @returns Array of history records
 */
export async function getLastHistoryRecords(limit: number = 10): Promise<HistoryRecord[]> {
  const collection = getHistoryCollection();
  
  const records = await collection
    .find({})
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
  
  // Convert MongoDB documents to plain objects, excluding _id field
  // This ensures proper JSON serialization
  return records.map((doc: any) => {
    // Use destructuring to exclude _id, with fallback for safety
    const { _id, ...record } = doc;
    // Ensure all required fields are present
    return {
      timestamp: record.timestamp || '',
      ip: record.ip || 'unknown',
      rates: record.rates || { USD: null, EUR: null, CNY: null },
    } as HistoryRecord;
  });
}

/**
 * Closes the database connection
 */
export async function closeDatabaseConnection(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('MongoDB connection closed');
  }
}
