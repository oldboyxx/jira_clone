import { Connection } from 'typeorm';
import AppDataSource from './datasource';

const createDatabaseConnection = async (): Promise<Connection> => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  return AppDataSource;
};

export default createDatabaseConnection;
