import { Elysia } from 'elysia'
import { jwtPlugin } from '@/plugins/jwt'
import { TransactionService } from './service'
import { TransactionSchema, TransactionQuerySchema } from './model'
import { SuccessResponseSchema, ErrorResponseSchema } from '@/types/schemas'
import { prisma } from '@/utils/database'

export const transactionsModule = new Elysia({ prefix: '/api/transactions' })
  .use(jwtPlugin)
  .post(
    '/',
    async ({ body, set, jwt, headers }) => {
      try {
        // Manual authentication for now
        const authorization = headers.authorization
        if (!authorization || !authorization.startsWith('Bearer ')) {
          set.status = 401
          return {
            success: false,
            message: 'Authentication required'
          }
        }

        const token = authorization.slice(7)
        const payload = await jwt.verify(token)
        
        if (!payload) {
          set.status = 401
          return {
            success: false,
            message: 'Invalid token'
          }
        }

        // Extract userId from payload
        const userId = (payload as any).userId
        if (!userId) {
          set.status = 401
          return {
            success: false,
            message: 'Invalid token structure'
          }
        }

        // Verify user exists
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { id: true, username: true, role: true }
        })

        if (!user) {
          set.status = 401
          return {
            success: false,
            message: 'User not found'
          }
        }

        const transaction = await TransactionService.create(body, user.id)
        return {
          success: true,
          data: transaction,
          message: 'Transaction created successfully'
        }
      } catch (error) {
        if (error instanceof Error) {
          if (error.message.includes('not found') || error.message.includes('Insufficient stock')) {
            set.status = 400
            return {
              success: false,
              message: error.message
            }
          }
        }
        throw error
      }
    },
    {
      body: TransactionSchema,
      response: {
        200: SuccessResponseSchema,
        400: ErrorResponseSchema,
        500: ErrorResponseSchema
      },
      error({ error, set }) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to create transaction',
          error: (error as Error).message
        }
      }
    }
  )
  .get(
    '/',
    async ({ query }) => {
      const transactions = await TransactionService.findAll(query)
      return {
        success: true,
        data: transactions
      }
    },
    {
      query: TransactionQuerySchema,
      response: {
        200: SuccessResponseSchema,
        500: ErrorResponseSchema
      },
      error({ error, set }) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to fetch transactions',
          error: (error as Error).message
        }
      }
    }
  )