import { MongoClient, Db } from "mongodb";

const DEFAULT_DB_NAME = "nextlevelhandy";

declare global {
  // eslint-disable-next-line no-var
  var _nlhMongoClientPromise: Promise<MongoClient> | undefined;
}

export function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  if (!global._nlhMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
    global._nlhMongoClientPromise = client.connect();
  }

  return global._nlhMongoClientPromise;
}

export async function getDb(dbName?: string): Promise<Db> {
  const client = await getMongoClient();
  const targetDb = dbName || process.env.MONGODB_DB || DEFAULT_DB_NAME;
  return client.db(targetDb);
}

export async function pingDatabase(): Promise<{ ok: boolean; dbName: string }> {
  const db = await getDb();
  const res = await db.command({ ping: 1 });
  return { ok: res?.ok === 1, dbName: db.databaseName };
}
