'use strict';

require('dotenv').config();
const bcrypt = require('bcrypt');

module.exports = {
  // Creates the admin user. If it already exists without a password, sets the password.
  async up(queryInterface, Sequelize) {
    const phone = process.env.ADMIN_PHONE || 'admin';
    const name = process.env.ADMIN_NAME || 'Admin';
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 8) {
      throw new Error('ADMIN_PASSWORD must be set and have 8 characters or more');
    }
    const passwordHash = await bcrypt.hash(password, 10);

    const [admin] = await queryInterface.sequelize.query(
      `SELECT id, "passwordHash" FROM "Users" WHERE phone = :phone LIMIT 1`,
      { replacements: { phone }, type: Sequelize.QueryTypes.SELECT }
    );
    if (!admin) {
      await queryInterface.bulkInsert('Users', [{ name, phone, role: 'admin', passwordHash }], {});
    } else if (!admin.passwordHash) {
      await queryInterface.bulkUpdate('Users', { passwordHash, role: 'admin' }, { id: admin.id });
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', { phone: process.env.ADMIN_PHONE || 'admin' }, {});
  }
};
