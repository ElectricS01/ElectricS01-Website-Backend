import { Op } from "sequelize"
import Users from "../models/users"

const expiry = new Date(Date.now() - 30 * 60_000)

const clearExpiredFields = async () => {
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
}

setInterval(clearExpiredFields, 60_000)
