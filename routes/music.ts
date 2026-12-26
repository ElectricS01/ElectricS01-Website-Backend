import { Request, Response, Router } from "express"
import { RequestUser } from "../types/express"

import { validateNumber, validateString, validateStringLength } from "../lib/validator"
import { broadcastSingleUserEvent, broadcastUserEvent } from "../lib/websocket"
import { createListen } from "../lib/songs"

import Listens from "../models/listens"
import Songs from "../models/songs"

import { wss } from ".."

const router = Router()

export default router

router.get("/listens", async (req: Request, res: Response) => {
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

router.post("/scrobble", async (req: Request, res: Response) => {
  if (!validateString(req, res, "event", "Event")) return
  const { event } = req.body
  if (
    event !== "scrobble" &&
    event !== "now_playing" &&
    event !== "paused" &&
    event !== "progress" &&
    event !== "stopped"
  ) {
    res.status(400).json({
      message: "Event unsupported"
    })
    return
  }

  if (!validateStringLength(req, res, "album", "Album", 100)) return
  if (!validateStringLength(req, res, "track", "Track", 80)) return
  if (!validateStringLength(req, res, "artist", "Artist", 70)) return

  if (req.body.artwork_mime_type || req.body.artwork_base64) {
    if (!validateStringLength(req, res, "artwork_mime_type", "Artwork MIME Type", 50)) return
    if (!validateStringLength(req, res, "artwork_base64", "Artwork Base64", 20000)) return
  }

  if (event !== "stopped") {
    if (!validateNumber(req, res, "duration_seconds", "Duration Seconds")) return
    if (!validateNumber(req, res, "position_seconds", "Position Seconds")) return
  }

  if (req.body.position_seconds > req.body.duration_seconds) {
    res.status(400).json({
      message: "Invalid playback duration or position"
    })
    return
  }

  const { user } = req as RequestUser
  if (event === "stopped") {
    await user.update({
      artworkBase64: null,
      artworkMimeType: null,
      playingSince: null,
      songAlbum: null,
      songArtist: null,
      songDurationSeconds: null,
      songPaused: false,
      songPositionSeconds: null,
      songPositionUpdatedAt: null,
      songTitle: null
    })
  } else {
    const isProgress = event === "progress"
    await user.update({
      artworkBase64: isProgress ? user.artworkBase64 : (req.body.artwork_base64 ?? null),
      artworkMimeType: isProgress ? user.artworkMimeType : (req.body.artwork_mime_type ?? null),
      songAlbum: req.body.album,
      songArtist: req.body.artist,
      songDurationSeconds:
        req.body.duration_seconds ?? (isProgress ? user.songDurationSeconds : null),
      songPaused: event === "paused",
      songPositionSeconds:
        req.body.position_seconds ?? (isProgress ? user.songPositionSeconds : null),
      songPositionUpdatedAt: new Date(),
      songTitle: req.body.track
    })
  }

  if (event === "scrobble") {
    let service = "electrics01"

    if (req.body.service) {
      if (!validateStringLength(req, res, "service", "Service", 20)) return

      // eslint-disable-next-line prefer-destructuring
      service = req.body.service
    }

    const listen = await createListen(
      req.body.album,
      req.body.artist,
      req.body.track,
      req.body.artwork_base64 ?? null,
      req.body.artwork_mime_type ?? null,
      service,
      user.id
    )

    broadcastSingleUserEvent(wss, user.id, { newListen: listen })
  }

  await broadcastUserEvent(wss, "changeUser", user, {
    excludeOffline: true
  })

  return res.sendStatus(204)
})
