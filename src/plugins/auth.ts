import { Elysia } from 'elysia'
import { jwtPlugin } from './jwt'
import { prisma } from '@/utils/database'

export interface JWTPayload {
  userId: number
  username: string
  role: 'ADMIN' | 'CASHIER'
  iat: number  // Issued at timestamp (in seconds)
  exp: number  // Expiration timestamp (in seconds)
}

export interface AuthUser {
  id: number
  username: string
  role: 'ADMIN' | 'CASHIER'
}

export interface AuthContext {
  user: AuthUser
}

export const authPlugin = new Elysia({ name: 'auth' })
  .use(jwtPlugin)
  .derive(async ({ headers, jwt, set }) => {
    const authorization = headers.authorization

    if (!authorization || !authorization.startsWith('Bearer ')) {
      set.status = 401
      throw new Error('Authentication required')
    }

    const token = authorization.slice(7)
    
    try {
      const payload = await jwt.verify(token) as JWTPayload | false
      
      if (!payload) {
        set.status = 401
        throw new Error('Invalid token')
      }

      // Type assertion for the payload to ensure it has our custom properties
      const typedPayload = payload as unknown as JWTPayload

      // Verify user still exists in database
      const user = await prisma.user.findUnique({
        where: { id: typedPayload.userId },
        select: { id: true, username: true, role: true }
      })

      if (!user) {
        set.status = 401
        throw new Error('User not found')
      }

      const userContext = {
        user: {
          id: user.id,
          username: user.username,
          role: user.role as 'ADMIN' | 'CASHIER'
        }
      }
      
      return userContext
    } catch (error) {
      set.status = 401
      throw new Error('Invalid token')
    }
  })

export const adminOnlyPlugin = new Elysia({ name: 'admin-only' })
  .derive((context) => {
    const user = (context as any).user
    const { set } = context
    
    if (!user || user.role !== 'ADMIN') {
      set.status = 403
      throw new Error('Admin access required')
    }
    // Return an object to satisfy Record<string, unknown>
    return {}
  })