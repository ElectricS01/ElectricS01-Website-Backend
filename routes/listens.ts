import { Request, Response, Router } from "express"
import { RequestUser } from "../types/express"

import Listens from "../models/listens"
import Songs from "../models/songs"
import Users from "../models/users"

const router = Router()

router.get("/", async (req: Request, res: Response) => {
  const listens = await Listens.findAll({
    attributes: ["id", "album", "artist", "createdAt", "service", "songId", "title"],
    include: [{ attributes: ["artworkBase64", "artworkMimeType"], model: Songs }],
    order: [["id", "DESC"]],
    where: {
      userId: (req as RequestUser).user.id
    }
  })
  res.json(listens)
})

router.get("/:userId", async (req: Request, res: Response) => {
  if (!req.params.userId) {
    res.status(400).json({
      message: "User id is required"
    })
    return
  }

  let user: Users | null = null

  if ((req as RequestUser).user.id !== parseInt(req.params.userId ?? "", 10)) {
    user = await Users.findOne({
      where: {
        id: parseInt(req.params.userId ?? "", 10)
      }
    })
    if (!user) {
      res.status(404).json({
        message: "User not found"
      })
      return
    }
    if (!user?.showListens) {
      res.status(403).json({
        message: "You cannot view this user's listens"
      })
      return
    }
  }

  const listens = await Listens.findAll({
    attributes: ["id", "album", "artist", "createdAt", "service", "songId", "title"],
    include: [{ attributes: ["artworkBase64", "artworkMimeType"], model: Songs }],
    order: [["id", "DESC"]],
    where: {
      userId: req.params.userId
    }
  })
  res.json({ listens, username: user?.username })
})

router.delete("/:id", async (req: Request, res: Response) => {
  const listen = await Listens.findOne({
    where: {
      id: req.params.id,
      userId: (req as RequestUser).user.id
    }
  })

  if (!listen) {
    return res.status(404).json({ message: "Listen not found" })
  }
  await listen.destroy()

  return res.sendStatus(204)
})

export default router
