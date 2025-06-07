import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env file, trying api/.env first, then root .env
const apiEnvPath = path.resolve(__dirname, '../../.env'); // This would be /app/api/.env if __dirname is /app/api/src/database
const rootEnvPath = path.resolve(__dirname, '../../../.env'); // This would be /app/.env if __dirname is /app/api/src/database

let envPathToUse = apiEnvPath;
if (require('fs').existsSync(rootEnvPath)) {
  envPathToUse = rootEnvPath;
} else if (!require('fs').existsSync(apiEnvPath)) {
  console.warn(`Warning: No .env file found at ${apiEnvPath} or ${rootEnvPath}. Using defaults or globally set environment variables.`);
  // To avoid error if no .env file is found at all with dotenv
  envPathToUse = 'nonexistent.env';
}

dotenv.config({ path: envPathToUse });

// It's good practice to ensure all necessary env variables are present
const requiredEnvVars = [
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_DATABASE',
];
for (const varName of requiredEnvVars) {
  if (!process.env[varName]) {
    // In a real app, you might throw an error or exit
    console.warn(`Warning: Environment variable ${varName} is not set.`);
  }
}

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [path.join(__dirname, '../entities/**/*.ts'), path.join(__dirname, '../entities/**/*.js')],
  migrations: [path.join(__dirname, './migrations/**/*.ts'), path.join(__dirname, './migrations/**/*.js')],
  synchronize: false, // Important: Disable synchronize when using migrations
  logging: process.env.NODE_ENV === 'development' ? true : ['error'], // Example: log all in dev, only errors in prod
};

const AppDataSource = new DataSource(dataSourceOptions);

export default AppDataSource;
