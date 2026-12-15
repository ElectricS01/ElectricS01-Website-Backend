import { Column, DataType, Model, Table } from "sequelize-typescript"

@Table
export default class Songs extends Model {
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

  @Column(DataType.TEXT)
  declare artworkBase64: string

  @Column(DataType.STRING)
  declare artworkMimeType: string
}
