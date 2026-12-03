import jwt from "jsonwebtoken"

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set.")
}

export const jwtSecret = process.env.JWT_SECRET

export const authenticate = (req, res, next) => {
  const authorization = req.get("authorization")
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : ""

  if (!token) {
    return res.status(401).json({ message: "Authentication required." })
  }

  try {
    const payload = jwt.verify(token, jwtSecret)
    if (typeof payload !== "object" || typeof payload.userId !== "string") {
      return res.status(401).json({ message: "Invalid authentication token." })
    }

    req.userId = payload.userId
    return next()
  } catch {
    return res.status(401).json({ message: "Invalid or expired authentication token." })
  }
}
