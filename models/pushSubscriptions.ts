import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript"
import Users from "./users"

@Table({ updatedAt: false })
export default class PushSubscriptions extends Model {
  @ForeignKey(() => Users)
  @Column({
    allowNull: false,
    type: DataType.INTEGER
  })
  declare userId: number

  @Column({
    allowNull: false,
    type: DataType.TEXT
  })
  declare endpoint: string

  @Column({
    allowNull: false,
    type: DataType.TEXT
  })
  declare p256dh: string

  @Column({
    allowNull: false,
    type: DataType.TEXT
  })
  declare auth: string

  @BelongsTo(() => Users)
  declare user: Users
}
