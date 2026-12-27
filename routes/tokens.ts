import { Router, Request, Response } from "express"
import AppTokens from "../models/appTokens"
import { RequestUser } from "../types/express"
import { createAppToken } from "../lib/auth"
import { validateStringLength, verifyPassword } from "../lib/validator"

const router = Router()

router.get("/", async (req: Request, res: Response) => {
  const tokens = await AppTokens.findAll({
    attributes: ["id", "name", "createdAt"],
    where: {
      userId: (req as RequestUser).user.id
    }
  })

  res.json(tokens)
})

router.post("/create", async (req: Request, res: Response) => {
  if (!validateStringLength(req, res, "name", "Name", 30)) return

  const token = await createAppToken((req as RequestUser).user.id, req.body.name)

  res.json(token)
})

router.post("/:id", async (req: Request, res: Response) => {
  if (!(await verifyPassword(req as RequestUser, res))) return

  if (!req.params.id) {
    res.status(400).json({
      message: "id is required"
    })
    return
  }

  const token = await AppTokens.findOne({
    attributes: ["token"],
    where: {
      id: req.params.id,
      userId: (req as RequestUser).user.id
    }
  })

  if (!token) {
    res.status(404).json({
      message: "Token not found"
    })
    return
  }

  res.json({ token: token.token })
})

router.delete("/:id", async (req: Request, res: Response) => {
  if (!(await verifyPassword(req as RequestUser, res))) return

  if (!req.params.id) {
    res.status(400).json({
      message: "id is required"
    })
    return
  }

  await AppTokens.destroy({
    where: {
      id: req.params.id,
      userId: (req as RequestUser).user.id
    }
  })

  res.json({ message: "Token deleted" })
})

export default router
