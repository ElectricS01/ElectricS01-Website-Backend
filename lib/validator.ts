import argon2 from "argon2"
import { Request, Response } from "express"
import { TOTP } from "otpauth"
import { RequestUser } from "../types/express"
import { isEmail } from "validator"
import Chats from "../models/chats"
import ChatAssociations from "../models/chatAssociations"
import Users from "../models/users"

export const validateNumber = function (
  req: Request,
  res: Response,
  field: string,
  display: string
): boolean {
  if (req.body[field] === undefined || req.body[field] === null) {
    res.status(400).json({
      message: `${display} is required`
    })
    return false
  }

  if (!Number.isInteger(req.body[field])) {
    res.status(400).json({
      message: `${display} must be a number`
    })
    return false
  }

  if (req.body[field] < 0) {
    res.status(400).json({
      message: `${display} must be a positive number`
    })
    return false
  }

  if (req.body[field] > 20_000) {
    res.status(400).json({
      message: `${display} must be less than 20,000`
    })
    return false
  }

  return true
}

export const validateString = function (
  req: Request,
  res: Response,
  field: string,
  display: string
): boolean {
  if (!req.body || !req.body[field]) {
    res.status(400).json({
      message: `${display} is required`
    })
    return false
  }

  if (typeof req.body[field] !== "string") {
    res.status(400).json({
      message: `${display} must be a string`
    })
    return false
  }

  return true
}

export const validateMaxLength = function (
  req: Request,
  res: Response,
  field: string,
  display: string,
  max: number
): boolean {
  if (!validateString(req, res, field, display)) return false

  req.body[field] = req.body[field].trim()

  if (req.body[field].length > max) {
    res.status(400).json({
      message: `${display} is too long`
    })
    return false
  }

  return true
}

export const validateStringLength = function (
  req: Request,
  res: Response,
  field: string,
  display: string,
  max: number,
  min: number = 1
): boolean {
  if (!validateMaxLength(req, res, field, display, max)) return false

  if (req.body[field].length < min) {
    res.status(400).json({
      message: `${display} is too short`
    })
    return false
  }

  return true
}

export const validateExactLength = function (
  req: Request,
  res: Response,
  field: string,
  display: string,
  length: number
): boolean {
  if (!validateString(req, res, field, display)) return false

  req.body[field] = req.body[field].trim()

  if (req.body[field].length !== length) {
    res.status(400).json({
      message: `${display} must be ${length} characters long`
    })
    return false
  }

  return true
}

export const validateUsername = function (req: Request, res: Response): boolean {
  return validateStringLength(req, res, "username", "Username", 50)
}

export const validateEmail = function (req: Request, res: Response): boolean {
  if (!validateString(req, res, "email", "Email")) return false

  req.body.email = req.body.email.trim()

  if (req.body.email.length === 0) {
    res.status(400).json({
      message: "Email is required"
    })
    return false
  }

  if (!isEmail(req.body.email)) {
    res.status(400).json({
      message: "Invalid email"
    })
    return false
  }

  return true
}

export const validatePassword = function (req: Request, res: Response): boolean {
  return validateStringLength(req, res, "password", "Password", 255, 4)
}

export const validatePublicKey = function (req: Request, res: Response): boolean {
  if (!validateString(req, res, "publicKey", "Public Key")) return false

  req.body.publicKey = req.body.publicKey.trim()

  if (req.body.publicKey.length !== 44) {
    res.status(400).json({
      message: "Invalid public key"
    })
    return false
  }

  return true
}

export const validatePrivateKey = function (req: Request, res: Response): boolean {
  return validateStringLength(req, res, "privateKey", "Private Key", 1024, 32)
}

export const validateEncryptedMessage = function (req: RequestUser, res: Response): boolean {
  if (!validateStringLength(req, res, "ciphertext", "Ciphertext", 10000)) return false
  if (!validateExactLength(req, res, "nonce", "Nonce", 32)) return false

  if (
    typeof req.body.keys !== "object" ||
    !Array.isArray(req.body.keys) ||
    req.body.keys.length !== 2
  ) {
    res.status(400).json({
      message: "Must have 2 keys"
    })
    return false
  }

  if (
    typeof req.body.keys[0] !== "object" ||
    typeof req.body.keys[1] !== "object" ||
    typeof req.body.keys[0].encryptedMessageKey !== "string" ||
    typeof req.body.keys[0].nonce !== "string" ||
    req.body.keys[0].encryptedMessageKey.length !== 64 ||
    req.body.keys[0].nonce.length !== 32 ||
    typeof req.body.keys[0].userId !== "number" ||
    typeof req.body.keys[1].encryptedMessageKey !== "string" ||
    typeof req.body.keys[1].nonce !== "string" ||
    req.body.keys[1].encryptedMessageKey.length !== 64 ||
    req.body.keys[1].nonce.length !== 32 ||
    typeof req.body.keys[1].userId !== "number"
  ) {
    res.status(400).json({
      message: "Keys must contain encryptedMessageKey, nonce, userId"
    })
    return false
  }

  if (req.body.keys[1].userId !== req.user.id) {
    res.status(400).json({
      message: "Invalid userId"
    })
    return false
  }

  return true
}

export const isAllowedToMessage = async function (
  req: RequestUser,
  res: Response
): Promise<Chats | undefined> {
  if (!req.body.chatId) {
    res.status(400).json({
      message: "Chat not specified"
    })
    return
  }
  const chat = await Chats.findOne({
    include: [
      {
        model: ChatAssociations,
        required: false,
        where: {
          userId: req.user.id
        }
      }
    ],
    where: {
      id: req.body.chatId
    }
  })

  if (!chat) {
    res.status(400).json({
      message: "Chat does not exist"
    })
    return
  }

  if (!chat.association) {
    res.status(403).json({
      message: "You do not have access to this chat"
    })
    return
  }

  if (chat.requireVerification && !req.user.emailVerified) {
    res.status(400).json({
      message: "User not verified"
    })
    return
  }

  return chat
}

export const verifyUserPassword = async function (
  req: Request,
  res: Response,
  user: Users
): Promise<boolean> {
  if (!validatePassword(req, res)) return false

  if (!(await argon2.verify(user?.password, req.body.password))) {
    res.status(400).json({
      message: "Incorrect password"
    })
    return false
  }

  return true
}

export const verifyPassword = async function (req: RequestUser, res: Response): Promise<boolean> {
  return await verifyUserPassword(req, res, req.user)
}

export const verifyUserOtp = function (req: Request, res: Response, user: Users): boolean {
  if (!user.otpVerified) return true
  if (!validateExactLength(req, res, "token", "2FA code", 6)) return false

  const totp = new TOTP({
    algorithm: "SHA256",
    secret: user.otpSecret
  })

  if (totp.validate({ token: req.body.token, window: 1 }) === null) {
    res.status(401).json({ message: "2FA code is invalid" })
    return false
  }

  return true
}

export const verifyOtp = function (req: RequestUser, res: Response): boolean {
  return verifyUserOtp(req, res, req.user)
}
