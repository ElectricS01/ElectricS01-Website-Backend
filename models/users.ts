import { Column, DataType, HasMany, HasOne, Model, Table } from "sequelize-typescript"
import Friends from "../models/friends"
import Scores from "../models/scores"
import Passkeys from "../models/passkeys"
import { EncryptionType, UserStatus } from "../types/user"
import Listens from "./listens"

@Table
export default class Users extends Model {
  @Column({
    allowNull: false,
    unique: true
  })
  declare username: string

  @Column({
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  })
  declare email: string

  @Column
  declare password: string

  @Column({
    defaultValue: false
  })
  declare emailVerified: boolean

  @Column
  declare emailToken: string

  @Column({
    defaultValue: false
  })
  declare otpVerified: boolean

  @Column
  declare otpSecret: string

  @Column({
    defaultValue: false
  })
  declare admin: boolean

  @Column
  declare avatar: string

  @Column
  declare banner: string

  @Column(DataType.TEXT)
  declare description: string

  @Column({
    defaultValue: "everyone"
  })
  declare directMessages: string

  @Column({
    defaultValue: true
  })
  declare friendRequests: boolean

  @Column({
    defaultValue: true,
    type: DataType.BOOLEAN
  })
  declare dmNotifications: boolean

  @Column({
    defaultValue: false,
    type: DataType.BOOLEAN
  })
  declare groupNotifications: boolean

  @Column({
    defaultValue: false,
    type: DataType.BOOLEAN
  })
  declare globalNotifications: boolean

  @Column({
    allowNull: false,
    defaultValue: UserStatus.Online,
    type: DataType.STRING
  })
  declare status: UserStatus

  @Column
  declare statusMessage: string

  @Column
  declare gameName: string

  @Column
  declare gameStatus: string

  @Column(DataType.DATE)
  declare gameUpdatedAt: string

  @Column(DataType.STRING)
  declare songTitle: string

  @Column(DataType.STRING)
  declare songArtist: string

  @Column(DataType.STRING)
  declare songAlbum: string

  @Column({
    allowNull: false,
    defaultValue: false
  })
  declare songPaused: boolean

  @Column(DataType.INTEGER)
  declare songDurationSeconds: number

  @Column(DataType.INTEGER)
  declare songPositionSeconds: number

  @Column(DataType.DATE)
  declare songPositionUpdatedAt: string

  @Column(DataType.TEXT)
  declare artworkBase64: string

  @Column(DataType.STRING)
  declare artworkMimeType: string

  @Column(DataType.DATE)
  declare playingSince: string

  @Column({ defaultValue: true, type: DataType.BOOLEAN })
  declare showCreated: boolean

  @Column({ defaultValue: true, type: DataType.BOOLEAN })
  declare showListens: boolean

  @Column({ defaultValue: true, type: DataType.BOOLEAN })
  declare saveSwitcher: boolean

  @Column({
    allowNull: false,
    defaultValue: EncryptionType.Off,
    type: DataType.STRING
  })
  declare encryption: EncryptionType

  @Column({ defaultValue: false, type: DataType.BOOLEAN })
  declare savePrivateKey: boolean

  @Column(DataType.TEXT)
  declare publicKey: string

  @Column(DataType.TEXT)
  declare privateKey: string

  @Column({ defaultValue: [], type: DataType.JSON })
  declare switcherHistory: boolean

  @HasOne(() => Friends, "friendId")
  declare friend: Friends

  @HasMany(() => Scores, "userId")
  declare tetris: Scores[]

  @HasMany(() => Listens, "userId")
  declare listens: Listens[]

  @HasMany(() => Passkeys, "userId")
  declare passkeys: Passkeys[]
}
