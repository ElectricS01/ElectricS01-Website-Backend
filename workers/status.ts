import { Op } from "sequelize"
import Users from "../models/users"

const clearExpiredFields = async () => {
  console.log("[clearExpiredFields]: Starting")

  const expiry = new Date(Date.now() - 30 * 60_000)

  try {
    await Users.update(
      {
        gameName: null,
        gameStatus: null,
        playingSince: null
      },
      {
        where: {
          gameName: { [Op.not]: null },
          gameUpdatedAt: { [Op.lt]: expiry }
        }
      }
    )
    await Users.update(
      {
        artworkBase64: null,
        artworkMimeType: null,
        songAlbum: null,
        songArtist: null,
        songDurationSeconds: null,
        songPaused: false,
        songPositionSeconds: null,
        songPositionUpdatedAt: null,
        songTitle: null
      },
      {
        where: {
          songPositionUpdatedAt: { [Op.lt]: expiry },
          songTitle: { [Op.not]: null }
        }
      }
    )
  } catch (error) {
    console.error("Error clearing expired fields:", error)
  }

  console.log("[clearExpiredFields]: Finished")
}

setInterval(clearExpiredFields, 60_000)
