import { Request, Response, Router } from "express"
import { RequestUser } from "../types/express"
import { validateString, validateStringLength } from "../lib/validator"
import Listens from "../models/listens"
import { broadcastUserEvent } from "../lib/websocket"
import { wss } from ".."

const router = Router()

export default router

router.post("/scrobble", async (req: Request, res: Response) => {
  if (!validateStringLength(req, res, "album", "Album", 70)) return
  if (!validateStringLength(req, res, "track", "Track", 60)) return
  if (!validateStringLength(req, res, "artist", "Artist", 60)) return
  if (!validateStringLength(req, res, "artwork_mime_type", "Artwork MIME Type", 50)) return
  if (!validateStringLength(req, res, "artwork_base64", "Artwork Base64", 20000)) return
  if (!validateString(req, res, "event", "Event")) return
  const { event } = req.body
  if (
    event !== "scrobble" &&
    event !== "now_playing" &&
    event !== "paused" &&
    event !== "stopped"
  ) {
    res.status(400).json({
      message: "Event unsupported"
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
      songPaused: false,
      songTitle: null
    })
  } else {
    await user.update({
      artworkBase64: req.body.artwork_base64,
      artworkMimeType: req.body.artwork_mime_type,
      songAlbum: req.body.album,
      songArtist: req.body.artist,
      songPaused: event === "paused",
      songTitle: req.body.track
    })
  }

  if (event === "scrobble") {
    await Listens.create({
      album: req.body.album,
      artist: req.body.artist,
      title: req.body.track,
      userId: user.id
    })
  }

  await broadcastUserEvent(wss, "changeUser", user, {})

  return res.sendStatus(204)
})
