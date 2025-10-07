import { Elysia } from 'elysia'
import { jwt } from '@elysiajs/jwt'
import { Type } from '@sinclair/typebox'
import { prisma } from '@/utils/database'
import { comparePassword } from '@/utils/bcrypt'
import { authMiddleware, JWTPayload } from '@/middleware/auth'
import {
  LoginSchema,
  AuthResponseSchema,
  UserResponseSchema,
  SuccessResponseSchema,
  ErrorResponseSchema
} from '@/types/schemas'

export const authRoutes = new Elysia({ prefix: '/api/auth' })
  .use(
    jwt({
      name: 'jwt',
      secret: process.env.JWT_SECRET || 'your-secret-key'
    })
  )
  .post(
    '/login',
    async ({ body, jwt, set }) => {
      try {
        const { username, password } = body

        // Find user in database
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
          set.status = 401
          return {
            success: false,
            message: 'Invalid username or password'
          }
        }

        // Verify password
        const isPasswordValid = await comparePassword(password, user.password)
        if (!isPasswordValid) {
          set.status = 401
          return {
            success: false,
            message: 'Invalid username or password'
          }
        }

        // Generate JWT token
        const payload: JWTPayload = {
          userId: user.id,
          username: user.username,
          role: user.role as 'ADMIN' | 'CASHIER'
        }

        const token = await jwt.sign(payload as Record<string, any>)

        return {
          success: true,
          data: {
            token,
            user: {
              id: user.id,
              username: user.username,
              role: user.role
            }
          },
          message: 'Login successful'
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Internal server error',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      body: LoginSchema,
      response: {
        200: AuthResponseSchema,
        401: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .use(authMiddleware)
  .get(
    '/me',
    async ({ user, set }) => {
      try {
        // Get detailed user information
        const userDetails = await prisma.user.findUnique({
          where: { id: user.id },
          select: {
            id: true,
            username: true,
            role: true,
            createdAt: true,
            updatedAt: true
          }
        })

        if (!userDetails) {
          set.status = 404
          return {
            success: false,
            message: 'User not found'
          }
        }

        return {
          success: true,
          data: {
            id: userDetails.id,
            username: userDetails.username,
            role: userDetails.role,
            createdAt: userDetails.createdAt.toISOString(),
            updatedAt: userDetails.updatedAt.toISOString()
          }
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Internal server error',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      response: {
        200: Type.Object({
          success: Type.Literal(true),
          data: UserResponseSchema
        }),
        401: ErrorResponseSchema,
        404: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )