import { Elysia } from 'elysia'
import { prisma } from '@/utils/database'
import { authMiddleware } from '@/middleware/auth'
import {
  TransactionSchema,
  TransactionResponseSchema,
  TransactionQuerySchema,
  SuccessResponseSchema,
  ErrorResponseSchema
} from '@/types/schemas'

export const transactionRoutes = new Elysia({ prefix: '/api/transactions' })
  .use(authMiddleware)
  .post(
    '/',
    async ({ body, user, set }) => {
      try {
        const { items } = body as {
          items: { productId: number; quantity: number; priceAtTimeOfSale: number }[]
        }

        // Validate that all products exist and have sufficient stock
        const productIds = items.map(item => item.productId)
        const products = await prisma.product.findMany({
          where: { id: { in: productIds } }
        })

        if (products.length !== productIds.length) {
          set.status = 400
          return {
            success: false,
            message: 'One or more products not found'
          }
        }

        // Check stock availability
        for (const item of items) {
          const product = products.find((p: typeof products[0]) => p.id === item.productId)
          if (!product) {
            set.status = 400
            return {
              success: false,
              message: `Product with ID ${item.productId} not found`
            }
          }

          if (product.stock < item.quantity) {
            set.status = 400
            return {
              success: false,
              message: `Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`
            }
          }
        }

        // Calculate total amount
        const totalAmount = items.reduce((total, item) => {
          return total + (item.priceAtTimeOfSale * item.quantity)
        }, 0)

        // Create transaction with items and update stock in a database transaction
        const result = await prisma.$transaction(async (tx: typeof prisma) => {
          // Create the transaction record
          const transaction = await tx.transaction.create({
            data: {
              totalAmount,
              userId: user.id,
              items: {
                create: items.map(item => ({
                  productId: item.productId,
                  quantity: item.quantity,
                  priceAtTimeOfSale: item.priceAtTimeOfSale
                }))
              }
            },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  role: true
                }
              },
              items: {
                include: {
                  product: {
                    select: {
                      id: true,
                      name: true,
                      category: true
                    }
                  }
                }
              }
            }
          })

          // Update product stock
          for (const item of items) {
            await tx.product.update({
              where: { id: item.productId },
              data: {
                stock: {
                  decrement: item.quantity
                }
              }
            })
          }

          return transaction
        })

        return {
          success: true,
          data: {
            id: result.id,
            totalAmount: Number(result.totalAmount),
            createdAt: result.createdAt.toISOString(),
            userId: result.userId,
            user: {
              id: result.user.id,
              username: result.user.username,
              role: result.user.role
            },
            items: result.items.map((item: {
              id: number;
              quantity: number;
              priceAtTimeOfSale: number;
              productId: number;
              product: {
                id: number;
                name: string;
                category: string;
              };
            }) => ({
              id: item.id,
              quantity: item.quantity,
              priceAtTimeOfSale: Number(item.priceAtTimeOfSale),
              productId: item.productId,
              product: {
                id: item.product.id,
                name: item.product.name,
                category: item.product.category
              }
            }))
          },
          message: 'Transaction created successfully'
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to create transaction',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      body: TransactionSchema,
      response: {
        200: SuccessResponseSchema,
        400: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .get(
    '/',
    async ({ query, set }) => {
      try {
        const { startDate, endDate } = query

        // Build where clause for date filtering
        const where: any = {}
        
        if (startDate || endDate) {
          where.createdAt = {}
          
          if (startDate) {
            where.createdAt.gte = new Date(startDate)
          }
          
          if (endDate) {
            // Add 1 day to include the end date
            const endDateTime = new Date(endDate)
            endDateTime.setDate(endDateTime.getDate() + 1)
            where.createdAt.lt = endDateTime
          }
        }

        const transactions = await prisma.transaction.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                role: true
              }
            },
            items: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    category: true
                  }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        })

        const formattedTransactions = transactions.map((transaction: {
          id: number;
          totalAmount: number;
          createdAt: Date;
          userId: number;
          user: {
            id: number;
            username: string;
            role: string;
          };
          items: {
            id: number;
            quantity: number;
            priceAtTimeOfSale: number;
            productId: number;
            product: {
              id: number;
              name: string;
              category: string;
            };
          }[];
        }) => ({
          id: transaction.id,
          totalAmount: Number(transaction.totalAmount),
          createdAt: transaction.createdAt.toISOString(),
          userId: transaction.userId,
          user: {
            id: transaction.user.id,
            username: transaction.user.username,
            role: transaction.user.role
          },
          items: transaction.items.map(item => ({
            id: item.id,
            quantity: item.quantity,
            priceAtTimeOfSale: Number(item.priceAtTimeOfSale),
            productId: item.productId,
            product: {
              id: item.product.id,
              name: item.product.name,
              category: item.product.category
            }
          }))
        }))

        return {
          success: true,
          data: formattedTransactions
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to fetch transactions',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      query: TransactionQuerySchema,
      response: {
        200: SuccessResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )