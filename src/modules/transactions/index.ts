import { Elysia } from 'elysia'
import { authPlugin } from '@/plugins/auth'
import { TransactionService } from './service'
import { TransactionSchema, TransactionQuerySchema } from './model'
import { SuccessResponseSchema, ErrorResponseSchema } from '@/types/schemas'

export const transactionsModule = new Elysia({ prefix: '/api/transactions' })
  .use(authPlugin)
  .post(
    '/',
    async ({ body, set, jwt, headers }) => {
      try {
        const token = headers.authorization?.replace('Bearer ', '')
        if (!token) {
          set.status = 401
          return {
            success: false,
            message: 'Unauthorized'
          }
        }
        
        const payload = await jwt.verify(token)
        if (!payload) {
          set.status = 401
          return {
            success: false,
            message: 'Invalid token'
          }
        }
        
        const userId = payload.sub
        if (!userId) {
          set.status = 401
          return {
            success: false,
            message: 'Unauthorized'
          }
        }
        const transaction = await TransactionService.create(body, parseInt(userId))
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