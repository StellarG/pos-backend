import { Elysia, Context } from 'elysia'
import { jwt } from '@elysiajs/jwt'
import { prisma } from '@/utils/database'

export interface JWTPayload {
  userId: number
  username: string
  role: 'ADMIN' | 'CASHIER'
}

export const authMiddleware = (app: Elysia) =>
  app
    .use(
      jwt({
        name: 'jwt',
        secret: process.env.JWT_SECRET || 'your-secret-key'
      })
    )
    .derive(async ({ headers, jwt, set }) => {
      const authorization = headers.authorization

      if (!authorization || !authorization.startsWith('Bearer ')) {
        set.status = 401
        throw new Error('Authentication required')
      }

      const token = authorization.slice(7) // Remove 'Bearer ' prefix
      
      try {
        const payload = await jwt.verify(token) as JWTPayload | false
        
        if (!payload) {
          set.status = 401
          throw new Error('Invalid token')
        }

        // Verify user still exists in database
        const user = await prisma.user.findUnique({
          where: { id: payload.userId },
          select: { id: true, username: true, role: true }
        })

        if (!user) {
          set.status = 401
          throw new Error('User not found')
        }

        return {
          user: {
            id: user.id,
            username: user.username,
            role: user.role as 'ADMIN' | 'CASHIER'
          }
        }
      } catch (error) {
        set.status = 401
        throw new Error('Invalid token')
      }
    })

export const adminOnlyMiddleware = (app: Elysia) =>
  app.derive(({ user, set }) => {
    if (user.role !== 'ADMIN') {
      set.status = 403
      throw new Error('Admin access required')
    }
    return {}
  })