import { Elysia } from 'elysia'
import { prisma } from '@/utils/database'
import { authMiddleware, adminOnlyMiddleware } from '@/middleware/auth'
import {
  ProductSchema,
  ProductUpdateSchema,
  ProductResponseSchema,
  ProductQuerySchema,
  SuccessResponseSchema,
  ErrorResponseSchema
} from '@/types/schemas'

export const productRoutes = new Elysia({ prefix: '/api/products' })
  .use(authMiddleware)
  .get(
    '/',
    async ({ query, set }) => {
      try {
        const { q, category } = query

        // Build where clause for filtering
        const where: any = {}
        
        if (q) {
          where.name = {
            contains: q,
            mode: 'insensitive'
          }
        }
        
        if (category) {
          where.category = category
        }

        const products = await prisma.product.findMany({
          where,
          orderBy: { createdAt: 'desc' }
        })

        const formattedProducts = products.map((product: typeof products[number]) => ({
          id: product.id,
          name: product.name,
          price: Number(product.price),
          stock: product.stock,
          category: product.category,
          imageUrl: product.imageUrl,
          createdAt: product.createdAt.toISOString(),
          updatedAt: product.updatedAt.toISOString()
        }))

        return {
          success: true,
          data: formattedProducts
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to fetch products',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      query: ProductQuerySchema,
      response: {
        200: SuccessResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .get(
    '/:id',
    async ({ params, set }) => {
      try {
        const productId = parseInt(params.id)
        
        if (isNaN(productId)) {
          set.status = 400
          return {
            success: false,
            message: 'Invalid product ID'
          }
        }

        const product = await prisma.product.findUnique({
          where: { id: productId }
        })

        if (!product) {
          set.status = 404
          return {
            success: false,
            message: 'Product not found'
          }
        }

        return {
          success: true,
          data: {
            id: product.id,
            name: product.name,
            price: Number(product.price),
            stock: product.stock,
            category: product.category,
            imageUrl: product.imageUrl,
            createdAt: product.createdAt.toISOString(),
            updatedAt: product.updatedAt.toISOString()
          }
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to fetch product',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      response: {
        200: SuccessResponseSchema,
        400: ErrorResponseSchema,
        404: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .use(adminOnlyMiddleware)
  .post(
    '/',
    async ({ body, set }) => {
      try {
        const product = await prisma.product.create({
          data: {
            name: body.name,
            price: body.price,
            stock: body.stock,
            category: body.category,
            imageUrl: body.imageUrl || null
          }
        })

        return {
          success: true,
          data: {
            id: product.id,
            name: product.name,
            price: Number(product.price),
            stock: product.stock,
            category: product.category,
            imageUrl: product.imageUrl,
            createdAt: product.createdAt.toISOString(),
            updatedAt: product.updatedAt.toISOString()
          },
          message: 'Product created successfully'
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to create product',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      body: ProductSchema,
      response: {
        200: SuccessResponseSchema,
        403: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .put(
    '/:id',
    async ({ params, body, set }) => {
      try {
        const productId = parseInt(params.id)
        
        if (isNaN(productId)) {
          set.status = 400
          return {
            success: false,
            message: 'Invalid product ID'
          }
        }

        // Check if product exists
        const existingProduct = await prisma.product.findUnique({
          where: { id: productId }
        })

        if (!existingProduct) {
          set.status = 404
          return {
            success: false,
            message: 'Product not found'
          }
        }

        // Build update data
        const updateData: any = {}
        if (body.name !== undefined) updateData.name = body.name
        if (body.price !== undefined) updateData.price = body.price
        if (body.stock !== undefined) updateData.stock = body.stock
        if (body.category !== undefined) updateData.category = body.category
        if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl

        const product = await prisma.product.update({
          where: { id: productId },
          data: updateData
        })

        return {
          success: true,
          data: {
            id: product.id,
            name: product.name,
            price: Number(product.price),
            stock: product.stock,
            category: product.category,
            imageUrl: product.imageUrl,
            createdAt: product.createdAt.toISOString(),
            updatedAt: product.updatedAt.toISOString()
          },
          message: 'Product updated successfully'
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to update product',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      body: ProductUpdateSchema,
      response: {
        200: SuccessResponseSchema,
        400: ErrorResponseSchema,
        403: ErrorResponseSchema,
        404: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )
  .delete(
    '/:id',
    async ({ params, set }) => {
      try {
        const productId = parseInt(params.id)
        
        if (isNaN(productId)) {
          set.status = 400
          return {
            success: false,
            message: 'Invalid product ID'
          }
        }

        // Check if product exists
        const existingProduct = await prisma.product.findUnique({
          where: { id: productId }
        })

        if (!existingProduct) {
          set.status = 404
          return {
            success: false,
            message: 'Product not found'
          }
        }

        await prisma.product.delete({
          where: { id: productId }
        })

        return {
          success: true,
          data: null,
          message: 'Product deleted successfully'
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to delete product',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      response: {
        200: SuccessResponseSchema,
        400: ErrorResponseSchema,
        403: ErrorResponseSchema,
        404: ErrorResponseSchema,
        500: ErrorResponseSchema
      }
    }
  )