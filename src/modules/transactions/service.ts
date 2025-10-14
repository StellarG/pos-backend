import { prisma } from '@/utils/database'
import { Static } from '@sinclair/typebox'
import { TransactionSchema, TransactionQuerySchema } from './model'

export type TransactionRequest = Static<typeof TransactionSchema>
export type TransactionQuery = Static<typeof TransactionQuerySchema>

export interface TransactionResponse {
  id: number
  totalAmount: number
  subtotal: number
  taxAmount: number
  taxRate: number
  paymentType: string
  createdAt: string
  userId: number
  user: {
    id: number
    username: string
    role: string
  }
  items: Array<{
    id: number
    quantity: number
    priceAtTimeOfSale: number
    productId: number
    product: {
      id: number
      name: string
      category: string
    }
  }>
}

export abstract class TransactionService {
  static async create(data: TransactionRequest, userId: number): Promise<TransactionResponse> {
    const { items, taxRate = 0.11, paymentType = 'CASH' } = data

    // Validate that all products exist and have sufficient stock
    const productIds = items.map(item => item.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } }
    })

    if (products.length !== productIds.length) {
      throw new Error('One or more products not found')
    }

    // Check stock availability
    for (const item of items) {
      const product = products.find((p: { id: number }) => p.id === item.productId)
      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found`)
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`)
      }
    }

    // Calculate subtotal
    const subtotal = items.reduce((total, item) => {
      return total + (item.priceAtTimeOfSale * item.quantity)
    }, 0)

    // Calculate tax
    const taxAmount = subtotal * taxRate
    const totalAmount = subtotal + taxAmount

    // Create transaction with items and update stock in a database transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the transaction record
      const transaction = await tx.transaction.create({
        data: {
          totalAmount,
          subtotal,
          taxAmount,
          taxRate,
          paymentType,
          userId,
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
      id: result.id,
      totalAmount: Number(result.totalAmount),
      subtotal: Number((result as any).subtotal),
      taxAmount: Number((result as any).taxAmount),
      taxRate: Number((result as any).taxRate),
      paymentType: (result as any).paymentType,
      createdAt: result.createdAt.toISOString(),
      userId: result.userId,
      user: {
        id: result.user.id,
        username: result.user.username,
        role: result.user.role
      },
      items: result.items.map((item) => ({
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
    }
  }

  static async findAll(query: TransactionQuery): Promise<TransactionResponse[]> {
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

    return transactions.map((transaction) => ({
      id: transaction.id,
      totalAmount: Number(transaction.totalAmount),
      subtotal: Number((transaction as any).subtotal),
      taxAmount: Number((transaction as any).taxAmount),
      taxRate: Number((transaction as any).taxRate),
      paymentType: (transaction as any).paymentType,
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
  }
}