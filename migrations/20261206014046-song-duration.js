/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Users", "songDurationSeconds", {
      type: Sequelize.INTEGER
    })
    await queryInterface.addColumn("Users", "songPositionSeconds", {
      type: Sequelize.INTEGER
    })
    await queryInterface.addColumn("Users", "songPositionUpdatedAt", {
      type: Sequelize.DATE
    })
    await queryInterface.addColumn("Listens", "createdAt", {
      allowNull: false,
      type: Sequelize.DATE
    })
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("Users", "songPositionUpdatedAt")
    await queryInterface.removeColumn("Users", "songPositionSeconds")
    await queryInterface.removeColumn("Users", "songDurationSeconds")
    await queryInterface.removeColumn("Listens", "createdAt")
  }
}
