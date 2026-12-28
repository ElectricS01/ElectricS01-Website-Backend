/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Users", "showListens", {
      defaultValue: true,
      type: Sequelize.BOOLEAN
    })
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("Users", "showListens")
  }
}
