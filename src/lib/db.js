import mongoose from 'mongoose';

let cached = global.__pjkfMongoose;

if (!cached) {
  cached = global.__pjkfMongoose = { conn: null, promise: null };
}

function resolveMongoUri() {
  const raw = process.env.MONGODB_URI;
  if (typeof raw === 'string' && raw.trim()) {
    // Strip accidental surrounding quotes/whitespace from dashboard env entries
    return raw.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  }

  // Only allow localhost fallback during local development
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    return 'mongodb://127.0.0.1:27017/pavitra_jeev_karunamaya';
  }

  const err = new Error('MONGODB_URI is not set in this deployment environment.');
  err.code = 'MISSING_MONGODB_URI';
  throw err;
}

export function getMongoErrorHint(err) {
  const msg = String(err?.message || '');
  const code = err?.code || '';
  const name = err?.name || '';

  if (code === 'MISSING_MONGODB_URI') {
    return 'MONGODB_URI is missing in this environment. Add it in Vercel Project Settings → Environment Variables (enable Production) and redeploy.';
  }

  if (code === 'LOCALHOST_ON_VERCEL') {
    return 'MONGODB_URI points to localhost/127.0.0.1, which is unreachable from Vercel. Use a MongoDB Atlas connection string (mongodb+srv://...) and redeploy.';
  }

  if (
    msg.includes('bad auth') ||
    msg.includes('Authentication failed') ||
    code === 8000 ||
    code === 18
  ) {
    return 'MongoDB authentication failed. Verify the Atlas username and password (URL-encode special characters like @, #, :, /, % in the password).';
  }

  if (
    msg.includes('querySrv') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('ESERVFAIL') ||
    msg.includes('EAI_AGAIN')
  ) {
    return 'MongoDB hostname DNS lookup failed. Check your MONGODB_URI cluster address for typos.';
  }

  if (
    name === 'MongoServerSelectionError' ||
    msg.includes('Server selection timed out') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('TLSV1_ALERT') ||
    msg.includes('SSL alert') ||
    msg.includes('IP that isn\'t whitelisted')
  ) {
    return 'Could not reach MongoDB Atlas. In Atlas → Network Access, add 0.0.0.0/0 (Allow Access from Anywhere) so Vercel serverless functions can connect.';
  }

  if (msg.includes('Invalid scheme') || msg.includes('URI malformed') || msg.includes('Cannot parse')) {
    return 'MONGODB_URI format is invalid. It should start with mongodb+srv:// or mongodb:// with no extra quotes or spaces.';
  }

  return 'Database connection unavailable. Check Vercel Function Logs for the exact MongoDB error.';
}

export async function connectDB() {
  const readyState = mongoose.connection.readyState;
  if (cached.conn && readyState === 1) {
    return cached.conn;
  }

  // Clear stale cache if connection closed or dropped
  if (readyState === 0 || readyState === 3) {
    cached.conn = null;
    cached.promise = null;
  }

  const uri = resolveMongoUri();

  if (process.env.VERCEL && /:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(uri)) {
    const err = new Error('MONGODB_URI points to localhost on Vercel.');
    err.code = 'LOCALHOST_ON_VERCEL';
    throw err;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose
      .connect(uri, opts)
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.conn = null;
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}
