import { NextFunction, Request, Response } from "express"
import { RequestAppToken, RequestUser } from "../types/express"
import Sessions from "../models/sessions"
import Users from "../models/users"
import cryptoRandomString from "crypto-random-string"
import AppTokens from "../models/appTokens"

const SESSION_LENGTH_MS = 30 * 24 * 60 * 60 * 1000

export const createSession = async (
  userId: number,
  userAgent: string,
  ip: string | undefined
): Promise<Sessions> =>
  await Sessions.create({
    expiresAt: new Date(Date.now() + SESSION_LENGTH_MS),
    ip,
    token: cryptoRandomString({ length: 128 }),
    userAgent,
    userId
  })

export const createAppToken = async (userId: number, name: string): Promise<AppTokens> =>
  await AppTokens.create({
    name,
    token: cryptoRandomString({ length: 128 }),
    userId
  })

export const auth = async function auth(req: Request, res: Response, next: NextFunction) {
  const token = req.header("Authorization")
  if (!token) {
    res.status(401).send("Access denied. No token provided.")
    return
  }
  const session = await Sessions.findOne({
    include: [
      {
        as: "user",
        model: Users
      }
    ],
    where: { token }
  })

  if (!session || !session.user) {
    if (req.path === "/api/user") {
      const appToken = await AppTokens.findOne({
        include: [
          {
            as: "user",
            model: Users
          }
        ],
        where: { token }
      })

      if (!appToken || !appToken.user) {
        res.status(401).send("Access denied. Invalid token.")
        return
      }

      const reqUser = req as RequestUser
      reqUser.user = appToken.user
      reqUser.session = appToken

      next()
      return
    }

    res.status(401).send("Access denied. Invalid token.")
    return
  }

  if (session.expiresAt && session.expiresAt < new Date()) {
    await session.destroy()
    res.status(401).send("Access denied. Token expired.")
    return
  }

  const reqUser = req as RequestUser
  reqUser.user = session.user
  reqUser.session = session

  next()
}

export const appAuth = async function (req: Request, res: Response, next: NextFunction) {
  const token = req.header("Authorization")
  if (!token) {
    res.status(401).send("Access denied. No app token provided.")
    return
  }

  const appToken = await AppTokens.findOne({
    include: [
      {
        as: "user",
        model: Users
      }
    ],
    where: { token }
  })

  if (!appToken || !appToken.user) {
    res.status(401).send("Access denied. Invalid app token.")
    return
  }

  const appReq = req as RequestAppToken
  appReq.user = appToken.user
  appReq.appToken = appToken

  next()
}
