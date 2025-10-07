import { Elysia } from 'elysia'
import { jwtPlugin } from '@/plugins/jwt'
import { authPlugin } from '@/plugins/auth'
import { AuthService } from './service'
import { LoginSchema, AuthResponseSchema, UserInfoSchema } from './model'
import { ErrorResponseSchema, SuccessResponseSchema } from '@/types/schemas'
import type { LoginRequest } from './model'

export const authModule = new Elysia({ prefix: '/api/auth' })
  .use(jwtPlugin)
  .post(
    '/login',
    async ({ body, jwt, set }) => {
      try {
        const { username, password } = body as LoginRequest

        const user = await AuthService.validateUser(username, password)
        if (!user) {
          set.status = 401
          return {
            success: false,
            message: 'Invalid username or password'
          }
        }

        const payload = AuthService.createJWTPayload(user)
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
          message: 'Login failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      detail: {
        summary: 'User Login',
        description: 'Authenticate user with username and password',
        tags: ['Authentication'],
        requestBody: {
          description: 'User login credentials',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string', example: 'admin' },
                  password: { type: 'string', example: 'password123' }
                },
                required: ['username', 'password']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                        user: { $ref: '#/components/schemas/User' }
                      }
                    },
                    message: { type: 'string', example: 'Login successful' }
                  }
                }
              }
            }
          },
          '401': {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' }
              }
            }
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' }
              }
            }
          }
        }
      },
      body: LoginSchema,
      response: {
        200: AuthResponseSchema,
        401: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .use(authPlugin)
  .get(
    '/me',
    async ({ user, set }) => {
      try {
        const userDetails = await AuthService.getUserById(user.id)
        
        if (!userDetails) {
          set.status = 404
          return {
            success: false,
            message: 'User not found'
          }
        }

        const userInfo = await import('@/utils/database').then(async ({ prisma }) => {
          return prisma.user.findUnique({
            where: { id: user.id },
            select: {
              id: true,
              username: true,
              role: true,
              createdAt: true,
              updatedAt: true
            }
          })
        })

        return {
          success: true,
          data: {
            id: userInfo!.id,
            username: userInfo!.username,
            role: userInfo!.role,
            createdAt: userInfo!.createdAt.toISOString(),
            updatedAt: userInfo!.updatedAt.toISOString()
          }
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to get user info',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      detail: {
        summary: 'Get Current User Info',
        description: 'Get detailed information about the currently authenticated user',
        tags: ['Authentication'],
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'User information retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        id: { type: 'integer', example: 1 },
                        username: { type: 'string', example: 'admin' },
                        role: { type: 'string', enum: ['ADMIN', 'CASHIER'], example: 'ADMIN' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                      }
                    }
                  }
                }
              }
            }
          },
          '401': {
            description: 'Unauthorized - Invalid or missing token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' }
              }
            }
          },
          '404': {
            description: 'User not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' }
              }
            }
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' }
              }
            }
          }
        }
      },
      response: {
        200: SuccessResponseSchema,
        401: ErrorResponseSchema,
        404: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )