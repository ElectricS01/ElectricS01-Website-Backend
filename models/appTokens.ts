import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript"
import Users from "./users"

@Table
export default class AppTokens extends Model {
  @ForeignKey(() => Users)
  @Column({ allowNull: false, type: DataType.INTEGER })
  declare userId: number

  @Column({ allowNull: false, type: DataType.STRING })
  declare token: string

  @Column({ allowNull: false, type: DataType.STRING })
  declare name: string

  @BelongsTo(() => Users)
  declare user: Users
}
