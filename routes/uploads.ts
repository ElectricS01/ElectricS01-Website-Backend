import { Request, Response, Router } from "express"
import Uploads from "../models/uploads"
import { RequestUser, RequestUserFile } from "../types/express"
import path from "node:path"
import cryptoRandomString from "crypto-random-string"
import multer from "multer"
import { unlink } from "node:fs/promises"

const router = Router()

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_, file, cb) => {
    cb(
      null,
      cryptoRandomString({ length: 12 }) + path.extname(file.originalname)
    )
  }
})
const uploadHandler = multer({ storage })

router.get("/", async (req: Request, res: Response) => {
  const uploads = await Uploads.findAll({
    where: {
      userId: (req as RequestUser).user.id
    }
  })
  res.json(uploads)
})

router.post(
  "/upload",
  uploadHandler.single("attachment"),
  async (req: Request, res: Response) => {
    if ((req as RequestUserFile).user.id !== 1) {
      return res.status(400).json({
        message: "You don't have access to images"
      })
    }

    if (!req.file) {
      return res.status(400).json({
        message: "No files uploaded"
      })
    }

    await Uploads.create({
      fileName: req.file.filename,
      name: req.file.originalname,
      size: req.file.size,
      userId: (req as RequestUserFile).user.id
    })

    return res.status(201).json({
      message: req.file.filename
    })
  }
)

router.delete("/:id", async (req: Request, res: Response) => {
  const upload = await Uploads.findOne({
    where: {
      id: req.params.id,
      userId: (req as RequestUser).user.id
    }
  })

  if (!upload) {
    return res.status(404).json({ message: "Upload not found" })
  }

  await unlink(path.join("uploads", upload.fileName))
  await upload.destroy()

  return res.sendStatus(204)
})

export default router
