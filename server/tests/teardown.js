/**
 * Jest Global Teardown
 * Closes the Sequelize connection pool after all suites finish.
 */
module.exports = async () => {
    const { sequelize } = require('../models');
    await sequelize.close();
    console.log('\n✅ Test database connection closed.\n');
};
