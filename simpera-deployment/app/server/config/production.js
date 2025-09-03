import { drizzle } from 'drizzle-orm/neon-serverless';

// Production database configuration
export const createProductionDb = (databaseUrl) => {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required in production');
  }
  
  return drizzle(databaseUrl, {
    logger: false // Disable logging in production
  });
};

// Production configuration
export const productionConfig = {
  port: process.env.PORT || 3000,
  nodeEnv: 'production',
  cors: {
    origin: process.env.CORS_ORIGIN || process.env.APP_URL,
    credentials: true
  },
  session: {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: true, // HTTPS only in production
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  },
  upload: {
    destination: process.env.UPLOAD_DIR || 'uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    allowedTypes: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  }
};