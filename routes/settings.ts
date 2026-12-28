import { Request, Response, Router } from "express"
import { RequestUser } from "../types/express"
import axios, { AxiosError, AxiosResponse } from "axios"

import { checkValidImage } from "../lib/resolveEmbeds"
import { broadcastUserEvent } from "../lib/websocket"

import Sessions from "../models/sessions"
import Passkeys from "../models/passkeys"
import Users from "../models/users"

import { wss } from ".."

const router = Router()

router.get("/sessions", async (req: Request, res: Response) => {
  const sessions = await Sessions.findAll({
    attributes: ["id", "userAgent", "createdAt", "updatedAt", "expiresAt"],
    where: {
      userId: (req as RequestUser).user.id
    }
  })
  res.json(sessions)
})

router.get("/passkeys", async (req: Request, res: Response) => {
  const passkeys = await Passkeys.findAll({
    attributes: ["id", "name", "credentialDeviceType", "credentialBackedUp", "createdAt"],
    where: { userId: (req as RequestUser).user.id }
  })

  res.json(passkeys)
})

const imageProperties: string[] = ["avatar", "banner"]
const booleanProperties: string[] = [
  "friendRequests",
  "showListens",
  "showCreated",
  "saveSwitcher",
  "savePrivateKey",
  "dmNotifications",
  "groupNotifications",
  "globalNotifications"
]
const dmOptions: string[] = ["no one", "friends", "everyone"]
const encryptionOptions: string[] = ["never", "off", "on", "always"]
const properties: string[] = [
  "avatar",
  "banner",
  "friendRequests",
  "showListens",
  "showCreated",
  "saveSwitcher",
  "savePrivateKey",
  "description",
  "directMessages",
  "encryption",
  "dmNotifications",
  "groupNotifications",
  "globalNotifications"
]

router.post("/user-prop", async (req: Request, res: Response) => {
  if (!properties.includes(req.body.property)) {
    res.status(400).json({
      message: "No property selected"
    })
    return
  }

  const value = typeof req.body.val === "string" ? req.body.val.trim() : req.body.val

  if (
    (typeof value === "string" && value.length === 0) ||
    (typeof value !== "string" && typeof value !== "boolean")
  ) {
    res.status(400).json({
      message: "Value is required"
    })
    return
  }

  if (
    imageProperties.includes(req.body.property) &&
    (typeof value !== "string" || !(await checkValidImage(value)))
  ) {
    res.status(400).json({
      message: "Invalid image"
    })
    return
  }

  if (booleanProperties.includes(req.body.property) && typeof value !== "boolean") {
    res.status(400).json({
      message: "Invalid option"
    })
    return
  }

  if (
    req.body.property === "directMessages" &&
    (typeof value !== "string" || !dmOptions.includes(value))
  ) {
    res.status(400).json({
      message: "Invalid option"
    })
    return
  }

  if (
    req.body.property === "encryption" &&
    (typeof value !== "string" || !encryptionOptions.includes(value))
  ) {
    res.status(400).json({
      message: "Invalid option"
    })
    return
  }

  if (req.body.property === "description" && (typeof value !== "string" || value.length > 1000)) {
    res.status(400).json({
      message: "Invalid description"
    })
    return
  }

  await (req as RequestUser).user.update({
    [req.body.property]: value
  })
  if (req.body.property === "saveSwitcher") {
    await (req as RequestUser).user.update({
      switcherHistory: []
    })
  }
  if (req.body.property === "savePrivateKey") {
    await (req as RequestUser).user.update({
      privateKey: null
    })
  }
  if (req.body.property === "encryption") {
    await broadcastUserEvent(wss, "changeUser", (req as RequestUser).user, {
      excludeUserId: (req as RequestUser).user.id
    })
  }
  res.json({
    value
  })
})

router.post("/avatar", (req: Request, res: Response) => {
  axios
    .post(process.env.UPLOAD_LINK || "", req.body, {
      headers: {
        Authorization: process.env.UPLOAD_KEY
      }
    })
    .then(async (response: AxiosResponse) => {
      await Users.update(
        { avatar: response.data.attachment.attachment },
        { where: { id: (req as RequestUser).user.id } }
      )
      res.sendStatus(204)
    })
    .catch((e: AxiosError) => {
      console.log(e)
      res.status(500).send("Internal server error")
    })
})

export default router
