'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Nullable, because users from before this change have no password. They cannot log in.
    await queryInterface.addColumn('Users', 'passwordHash', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addIndex('Users', ['phone'], { unique: true, name: 'users_phone_unique' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('Users', 'users_phone_unique');
    await queryInterface.removeColumn('Users', 'passwordHash');
  }
};
