import { Request, Response, Router } from "express"
import { RequestUser } from "../types/express"

import Listens from "../models/listens"
import Songs from "../models/songs"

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
