import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript"
import Users from "../models/users"

@Table
export default class Sessions extends Model {
  @Column({ allowNull: false, type: DataType.STRING })
  declare token: string

  @ForeignKey(() => Users)
  @Column({ allowNull: false, type: DataType.INTEGER })
  declare userId: number

  @Column(DataType.STRING)
  declare userAgent: string

  @Column(DataType.STRING)
  declare ip: string

  @Column({ allowNull: false, type: DataType.DATE })
  declare expiresAt: Date

  @BelongsTo(() => Users)
  declare user: Users
}
