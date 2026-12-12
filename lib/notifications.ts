import webPush from "web-push"
import PushSubscriptions from "../models/pushSubscriptions"
import Users from "../models/users"
import { ChatType } from "../types/chat"

export const sendPushNotification = async function (
  user: Users,
  chatType: ChatType,
  data: {
    title: string
    body: string
    url?: string
  }
) {
  if (
    (chatType === ChatType.Group && !user.groupNotifications) ||
    (chatType === ChatType.Direct && !user.dmNotifications) ||
    (chatType === ChatType.Global && !user.globalNotifications)
  ) {
    return
  }

  const subscriptions = await PushSubscriptions.findAll({ where: { userId: user.id } })

  subscriptions.map(async (sub) => {
    try {
      await webPush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            auth: sub.auth,
            p256dh: sub.p256dh
          }
        },
        JSON.stringify(data)
      )
      console.log("Sent notification")
    } catch (error) {
      if (
        error instanceof webPush.WebPushError &&
        (error.statusCode === 404 || error.statusCode === 410)
      )
        await sub.destroy()
    }
  })
}
