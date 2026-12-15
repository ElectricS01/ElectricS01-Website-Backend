/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Songs", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      title: {
        allowNull: false,
        type: Sequelize.STRING
      },
      artist: {
        allowNull: false,
        type: Sequelize.STRING
      },
      album: {
        allowNull: false,
        type: Sequelize.STRING
      },
      artworkBase64: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      artworkMimeType: {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    })
    await queryInterface.addColumn("Listens", "service", {
      type: Sequelize.STRING
    })
    await queryInterface.addColumn("Listens", "songId", {
      type: Sequelize.INTEGER,
      references: {
        model: "Songs",
        key: "id"
      },
      onDelete: "RESTRICT"
    })
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("Listens", "songId")
    await queryInterface.removeColumn("Listens", "service")
    await queryInterface.dropTable("Songs")
  }
}
