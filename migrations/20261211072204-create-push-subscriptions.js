/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("PushSubscriptions", {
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
      endpoint: {
        allowNull: false,
        type: Sequelize.TEXT
      },
      p256dh: {
        allowNull: false,
        type: Sequelize.TEXT
      },
      auth: {
        allowNull: false,
        type: Sequelize.TEXT
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    })
    await queryInterface.addColumn("Users", "dmNotifications", {
      defaultValue: true,
      type: Sequelize.BOOLEAN
    })
    await queryInterface.addColumn("Users", "groupNotifications", {
      defaultValue: false,
      type: Sequelize.BOOLEAN
    })
    await queryInterface.addColumn("Users", "globalNotifications", {
      defaultValue: false,
      type: Sequelize.BOOLEAN
    })
    await queryInterface.addColumn("Sessions", "ip", {
      type: Sequelize.STRING
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable("PushSubscriptions")
    await queryInterface.removeColumn("Users", "dmNotifications")
    await queryInterface.removeColumn("Users", "groupNotifications")
    await queryInterface.removeColumn("Users", "globalNotifications")
    await queryInterface.removeColumn("Sessions", "ip")
  }
}
