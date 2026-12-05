import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table
} from "sequelize-typescript"
import Users from "./users"

@Table({ timestamps: false })
export default class Listens extends Model {
  @ForeignKey(() => Users)
  @Column({
    allowNull: false,
    type: DataType.INTEGER
  })
  declare userId: number

  @Column({
    allowNull: false,
    type: DataType.STRING
  })
  declare title: string

  @Column({
    allowNull: false,
    type: DataType.STRING
  })
  declare artist: string

  @Column({
    allowNull: false,
    type: DataType.STRING
  })
  declare album: string

  @BelongsTo(() => Users)
  declare user: Users
}
