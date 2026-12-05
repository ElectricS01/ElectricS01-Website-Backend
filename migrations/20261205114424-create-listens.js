/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Listens", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Users",
          key: "id"
        },
        onDelete: "CASCADE"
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
      }
    })

    await queryInterface.addColumn("Users", "songTitle", {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn("Users", "songArtist", {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn("Users", "songAlbum", {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn("Users", "artworkBase64", {
      type: Sequelize.TEXT,
      allowNull: true
    })

    await queryInterface.addColumn("Users", "artworkMimeType", {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn("Users", "songPaused", {
      allowNull: false,
      defaultValue: false,
      type: Sequelize.BOOLEAN
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable("Listens")
    await queryInterface.removeColumn("Users", "songTitle")
    await queryInterface.removeColumn("Users", "songArtist")
    await queryInterface.removeColumn("Users", "songAlbum")
    await queryInterface.removeColumn("Users", "artworkBase64")
    await queryInterface.removeColumn("Users", "artworkMimeType")
    await queryInterface.removeColumn("Users", "songPaused")
  }
}
