import dotenv from 'dotenv';
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (isProduction) {
    throw new Error('CRITICAL SECURITY ERROR: JWT_SECRET must be explicitly defined in production.');
  } else {
    console.warn('⚠️ [SECURITY WARNING] process.env.JWT_SECRET not set. Using ephemeral dev key for local development only.');
    jwtSecret = 'campustoolkit_dev_ephemeral_jwt_secret_key_2026';
  }
}

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || 'postgres://joineazy_user:joineazy_password@localhost:5432/joineazy_db',
  JWT_SECRET: jwtSecret,
  FRONTEND_URL: process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173',
  CLIENT_URL: process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173',
};
