const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

// Initialize Sequelize with connection pool configuration required by TRD
const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
    pool: {
        max: 20,
        min: 2,
        acquire: 30000,
        idle: 10000
    }
});

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        logger.info(`PostgreSQL Connected: ${sequelize.config.host}`);

        // Disable automatic sync in production or keep it controlled
        // We'll sync models later when they are defined
    } catch (error) {
        logger.error('Error connecting to PostgreSQL:', error.message);
        process.exit(1);
    }
};

module.exports = { sequelize, connectDB };
