import { Elysia } from 'elysia'
import { authPlugin, adminOnlyPlugin } from '@/plugins/auth'
import { UserService } from './service'
import { UserCreateSchema } from './model'
import { SuccessResponseSchema, ErrorResponseSchema } from '@/types/schemas'

export const usersModule = new Elysia({ prefix: '/api/users' })
  .use(authPlugin)
  .use(adminOnlyPlugin)
  .get(
    '/',
    async () => {
      const users = await UserService.findAll()
      return {
        success: true as const,
        data: users
      }
    },
    {
      response: {
        200: SuccessResponseSchema,
        403: ErrorResponseSchema,
        500: ErrorResponseSchema
      },
      error({ error, set }) {
        set.status = 500
        return {
          success: false as const,
          message: 'Failed to fetch users',
          error: 'message' in error ? (error as Error).message : String(error)
        }
      }
    }
  )
  .post(
    '/',
    async ({ body, set }) => {
      try {
        const user = await UserService.create(body)
        return {
          success: true as const,
          data: user,
          message: 'User created successfully'
        }
      } catch (error) {
        if (error instanceof Error && error.message.includes('already exists')) {
          set.status = 400
          return {
            success: false as const,
            message: error.message
          }
        }
        throw error
      }
    },
    {
      body: UserCreateSchema,
      response: {
        200: SuccessResponseSchema,
        400: ErrorResponseSchema,
        403: ErrorResponseSchema,
        500: ErrorResponseSchema
      },
      error({ error, set }) {
        set.status = 500
        return {
          success: false as const,
          message: 'Failed to create user',
          error: 'message' in error ? (error as Error).message : String(error)
        }
      }
    }
  )