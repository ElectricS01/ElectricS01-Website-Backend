import { Request } from "express"
import Sessions from "../models/sessions"
import Users from "../models/users"
import AppTokens from "../models/appTokens"
export interface RequestUser extends Request {
  user: Users
  session: Sessions | AppTokens
}
export interface RequestUserFile extends RequestUser {
  file: Express.Multer.File
}
export interface RequestAppToken extends Request {
  user: Users
  appToken: AppTokens
}
