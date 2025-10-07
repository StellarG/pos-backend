import { Elysia } from 'elysia'
import { prisma } from '@/utils/database'
import { hashPassword } from '@/utils/bcrypt'
import { authMiddleware, adminOnlyMiddleware } from '@/middleware/auth'
import {
  UserCreateSchema,
  UserResponseSchema,
  SuccessResponseSchema,
  ErrorResponseSchema
} from '@/types/schemas'

export const userRoutes = new Elysia({ prefix: '/api/users' })
  .use(authMiddleware)
  .use(adminOnlyMiddleware)
  .get(
    '/',
    async ({ set }) => {
      try {
        const users = await prisma.user.findMany({
          select: {
            id: true,
            username: true,
            role: true,
            createdAt: true,
            updatedAt: true
          },
          orderBy: { createdAt: 'desc' }
        })

        const formattedUsers = users.map((user: {
          id: number;
          username: string;
          role: string;
          createdAt: Date;
          updatedAt: Date;
        }) => ({
          id: user.id,
          username: user.username,
          role: user.role,
          createdAt: user.createdAt.toISOString(),
          updatedAt: user.updatedAt.toISOString()
        }))

        return {
          success: true,
          data: formattedUsers
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to fetch users',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      response: {
        200: SuccessResponseSchema,
        403: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .post(
    '/',
    async ({ body, set }) => {
      try {
        const { username, password, role } = body

        // Check if username already exists
        const existingUser = await prisma.user.findUnique({
          where: { username }
        })

        if (existingUser) {
          set.status = 400
          return {
            success: false,
            message: 'Username already exists'
          }
        }

        // Hash password
        const hashedPassword = await hashPassword(password)

        // Create user
        const user = await prisma.user.create({
          data: {
            username,
            password: hashedPassword,
            role
          },
          select: {
            id: true,
            username: true,
            role: true,
            createdAt: true,
            updatedAt: true
          }
        })

        return {
          success: true,
          data: {
            id: user.id,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString()
          },
          message: 'User created successfully'
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to create user',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      body: UserCreateSchema,
      response: {
        200: SuccessResponseSchema,
        400: ErrorResponseSchema,
        403: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )