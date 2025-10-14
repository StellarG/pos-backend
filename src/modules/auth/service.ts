import { prisma } from '@/utils/database'
import { comparePassword } from '@/utils/bcrypt'
import type { AuthUser, JWTPayload } from '@/plugins/auth'

export abstract class AuthService {
  static async validateUser(username: string, password: string): Promise<AuthUser | null> {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        password: true,
        role: true
      }
    })

    if (!user) {
      return null
    }

    const isPasswordValid = await comparePassword(password, user.password)
    if (!isPasswordValid) {
      return null
    }

    return {
      id: user.id,
      username: user.username,
      role: user.role as 'ADMIN' | 'CASHIER'
    }
  }

  static async getUserById(userId: number): Promise<AuthUser | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!user) {
      return null
    }

    return {
      id: user.id,
      username: user.username,
      role: user.role as 'ADMIN' | 'CASHIER'
    }
  }

  static createJWTPayload(user: AuthUser): JWTPayload {
    const now = Math.floor(Date.now() / 1000) // Current time in seconds
    const expiresIn = 24 * 60 * 60 // 24 hours in seconds

    return {
      userId: user.id,
      username: user.username,
      role: user.role,
      iat: now, // Issued at
      exp: now + expiresIn // Expires in 24 hours
    }
  }
}