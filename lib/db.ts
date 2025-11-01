import mongoose, { ConnectOptions } from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/employee-portal";

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local"
  );
}

interface CachedConnection {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: CachedConnection;
}

const cached: CachedConnection = global.mongoose || {
  conn: null,
  promise: null,
};

async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts: ConnectOptions = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts);
  }

  try {
    // Store the connection in the cache
    cached.conn = await cached.promise;
  } catch (e) {
    // Reset the cache if there's an error
    cached.promise = null;
    throw e;
  }

  return cached.conn as typeof mongoose;
}

// Only create the global cache in development
if (process.env.NODE_ENV !== "production") {
  global.mongoose = cached;
}

export default dbConnect;
