import { Request, Response, Router } from "express"
import webPush from "web-push"

import PushSubscriptions from "../models/pushSubscriptions"
import { RequestUser } from "../types/express"

webPush.setVapidDetails(
  process.env.VAPID_SUBJECT!,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

const router = Router()

export default router

router.post("/subscribe", async (req: Request, res: Response) => {
  await PushSubscriptions.create({
    auth: req.body.keys.auth,
    endpoint: req.body.endpoint,
    p256dh: req.body.keys.p256dh,
    userId: (req as RequestUser).user.id
  })

  return res.sendStatus(204)
})

router.post("/unsubscribe", async (req: Request, res: Response) => {
  await PushSubscriptions.destroy({
    where: {
      endpoint: req.body.endpoint,
      userId: (req as RequestUser).user.id
    }
  })

  return res.sendStatus(204)
})
