import { WebSocket, WebSocketServer } from "ws"

import { AuthWebSocket } from "../types/sockets"

import ChatAssociations from "../models/chatAssociations"
import Friends from "../models/friends"
import Users from "../models/users"
import { UserStatus } from "../types/user"

// Sends the provided event payload to all users in a chat
export const broadcastChatEvent = async function (
  wss: WebSocketServer,
  chatId: number,
  payload: Record<string, unknown>,
  excludeUserId?: number
) {
  const chatAssociations = await ChatAssociations.findAll({
    where: { chatId }
  })

  const recipientIds = new Set(chatAssociations.map((association) => association.userId))

  if (recipientIds.size === 0) {
    return
  }

  wss.clients.forEach((wsClient) => {
    const { user } = wsClient as AuthWebSocket

    if (!user) {
      return
    }

    if (excludeUserId !== undefined && user.id === excludeUserId) {
      return
    }

    if (!recipientIds.has(user.id)) {
      return
    }

    wsClient.send(JSON.stringify(payload))
  })
}

// Sends a changeUser or newUser event to every user (or to a chatId if provided)
export const broadcastUserEvent = async function (
  wss: WebSocketServer,
  eventName: "changeUser" | "newUser",
  user: Users,
  options?: {
    chatId?: number
    excludeUserId?: number
    excludeOffline?: boolean
  }
) {
  const recipientIds =
    eventName === "newUser" && options?.chatId !== undefined && options.chatId !== 1
      ? new Set(
          (
            await ChatAssociations.findAll({
              attributes: ["userId"],
              where: { chatId: options.chatId }
            })
          ).map((association) => association.userId)
        )
      : null

  if (recipientIds && recipientIds.size === 0) {
    return
  }

  const offline = options?.excludeOffline !== undefined && user.status === UserStatus.Offline

  const sendPromises = Array.from(wss.clients).map(async (wsClient: WebSocket) => {
    const recipient = (wsClient as AuthWebSocket).user

    if (!recipient) {
      return
    }

    if (offline && recipient.id !== user.id) {
      return
    }

    if (options?.excludeUserId !== undefined && recipient.id === options.excludeUserId) {
      return
    }

    if (recipientIds && !recipientIds.has(recipient.id)) {
      return
    }

    const friend = await Friends.findOne({
      where: {
        friendId: user.id,
        userId: recipient.id
      }
    })

    wsClient.send(
      JSON.stringify({
        [eventName]: {
          artworkBase64: user.artworkBase64,
          artworkMimeType: user.artworkMimeType,
          avatar: user.avatar,
          banner: user.banner,
          chatId: options?.chatId,
          description: user.description,
          encryption: user.encryption,
          friend: { status: friend?.status },
          friendRequests: user.friendRequests,
          gameName: user.gameName,
          gameStatus: user.gameStatus,
          id: user.id,
          playingSince: user.playingSince,
          publicKey: user.publicKey,
          songAlbum: user.songAlbum,
          songArtist: user.songArtist,
          songDurationSeconds: user.songDurationSeconds,
          songPaused: user.songPaused,
          songPositionSeconds: user.songPositionSeconds,
          songPositionUpdatedAt: user.songPositionUpdatedAt,
          songTitle: user.songTitle,
          status: user.status,
          statusMessage: user.statusMessage,
          username: user.username
        }
      })
    )
  })

  await Promise.all(sendPromises)
}

export const broadcastSingleUserEvent = function (
  wss: WebSocketServer,
  userId: number,
  payload: Record<string, unknown>
) {
  wss.clients.forEach((wsClient) => {
    const { user } = wsClient as AuthWebSocket

    if (!user || user.id !== userId) {
      return
    }

    wsClient.send(JSON.stringify(payload))
  })
}
