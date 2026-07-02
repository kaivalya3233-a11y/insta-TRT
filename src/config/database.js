import Sequelize from 'sequelize';
import logger from '../config/logger.js';
import dotenv from 'dotenv';
dotenv.config();
export { DataTypes } from 'sequelize';
import pg from 'pg';

/**** Variables for database connection ****/
let DATABASE = process.env.DATABASE_DEV;
let USERNAME = process.env.USERNAME_DEV;
let PASSWORD = process.env.PASSWORD_DEV;
let HOST = process.env.HOST_DEV;
let PORT = process.env.PORT_DEV;
let DIALECT = process.env.DIALECT_DEV;
/**** End of variables for database connection ****/

/**** Conditional environment variables based on NODE_ENV ****/
if (process.env.NODE_ENV === 'prod') {
  DATABASE = process.env.DATABASE_PROD;
  USERNAME = process.env.USERNAME_PROD;
  PASSWORD = process.env.PASSWORD_PROD;
  HOST = process.env.HOST_PROD;
  PORT = process.env.PORT_PROD;
  DIALECT = process.env.DIALECT_PROD;
} else if (process.env.NODE_ENV === 'test') {
  DATABASE = process.env.DATABASE_TEST;
  USERNAME = process.env.USERNAME_TEST;
  PASSWORD = process.env.PASSWORD_TEST;
  HOST = process.env.HOST_TEST;
  PORT = process.env.PORT_TEST;
  DIALECT = process.env.DIALECT_TEST;
}
/**** End of conditional environment variables ****/

/**** Ensure dialect defaults to postgres if not set ****/
DIALECT = DIALECT || 'postgres';
/**** End of dialect default ****/

/**** Sequelize instance with added SSL options for Neon DB ****/
const sequelize = new Sequelize(DATABASE, USERNAME, PASSWORD, {
  host: HOST,
  port: PORT,
  dialect: DIALECT,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});
/**** End of Sequelize instance ****/

/**** Database authentication and synchronization ****/
sequelize
  .authenticate()
  .then(() => {
    logger.info('Connected to the database.');
  })
  .catch((error) => {
    logger.error('Could not connect to the database.', error);
  });

// sequelize.sync();
/**** End of database authentication and synchronization ****/

/**** Export the sequelize instance ****/
export default sequelize;
/**** End of export ****/