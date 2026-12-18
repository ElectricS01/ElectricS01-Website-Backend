import sequelize from "../db"

import Listens from "../models/listens"
import Songs from "../models/songs"

export const createListen = async (
  album: string,
  artist: string,
  title: string,
  artworkBase64: string | null,
  artworkMimeType: string | null,
  service: string,
  userId: number
) => {
  const newListen = await sequelize.transaction(async (transaction) => {
    const [song] = await Songs.findOrCreate({
      defaults: {
        artworkBase64,
        artworkMimeType
      },
      transaction,
      where: { album, artist, title }
    })

    if (song.artworkBase64 === null && artworkBase64 !== null && artworkMimeType !== null) {
      await song.update({ artworkBase64, artworkMimeType }, { transaction })
    }

    const listen = await Listens.create(
      {
        album: song.album,
        artist: song.artist,
        service,
        songId: song.id,
        title: song.title,
        userId
      },
      { transaction }
    )

    return {
      album: listen.album,
      artist: listen.artist,
      createdAt: listen.createdAt,
      id: listen.id,
      service,
      song: {
        artworkBase64: song.artworkBase64,
        artworkMimeType: song.artworkMimeType
      },
      songId: listen.songId,
      title: listen.title
    }
  })

  return newListen
}
