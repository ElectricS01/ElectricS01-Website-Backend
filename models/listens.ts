import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript"
import Users from "./users"
import Songs from "./songs"

@Table({ updatedAt: false })
export default class Listens extends Model {
  @ForeignKey(() => Users)
  @Column({
    allowNull: false,
    type: DataType.INTEGER
  })
  declare userId: number

  @ForeignKey(() => Songs)
  @Column({
    allowNull: false,
    type: DataType.INTEGER
  })
  declare songId: number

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

  @Column({
    type: DataType.STRING
  })
  declare service: string

  @BelongsTo(() => Users)
  declare user: Users

  @BelongsTo(() => Songs)
  declare song: Songs
}
