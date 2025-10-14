import { Elysia } from 'elysia'
import { authPlugin, adminOnlyPlugin } from '@/plugins/auth'
import { ProductService } from './service'
import { 
  ProductSchema, 
  ProductUpdateSchema, 
  ProductQuerySchema, 
  ProductResponseSchema 
} from './model'
import { SuccessResponseSchema, ErrorResponseSchema } from '@/types/schemas'

export const productsModule = new Elysia({ prefix: '/api/products' })
  .use(authPlugin)
  .get(
    '/',
    async ({ query }) => {
      try {
        const products = await ProductService.findAll(query)
        return {
          success: true,
          data: products
        }
      } catch (error) {
        throw new Error(`Failed to fetch products: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    },
    {
      detail: {
        summary: 'Get All Products',
        description: 'Retrieve all products with optional search and category filtering',
        tags: ['Products'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'q',
            in: 'query',
            description: 'Search query for product name',
            required: false,
            schema: { type: 'string', example: 'coca' }
          },
          {
            name: 'category',
            in: 'query',
            description: 'Filter by product category',
            required: false,
            schema: { type: 'string', example: 'Beverages' }
          }
        ],
        responses: {
          '200': {
            description: 'Products retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Product' }
                    }
                  }
                }
              }
            }
          },
          '401': {
            description: 'Unauthorized',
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

        const product = await ProductService.findById(productId)

        if (!product) {
          set.status = 404
          return {
            success: false,
            message: 'Product not found'
          }
        }

        return {
          success: true,
          data: product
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
  .use(adminOnlyPlugin)
  .post(
    '/',
    async ({ body }) => {
      try {
        const product = await ProductService.create(body)
        return {
          success: true,
          data: product,
          message: 'Product created successfully'
        }
      } catch (error) {
        throw new Error(`Failed to create product: ${error instanceof Error ? error.message : 'Unknown error'}`)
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

        const product = await ProductService.update(productId, body)

        if (!product) {
          set.status = 404
          return {
            success: false,
            message: 'Product not found'
          }
        }

        return {
          success: true,
          data: product,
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

        const deleted = await ProductService.delete(productId)

        if (!deleted) {
          set.status = 404
          return {
            success: false,
            message: 'Product not found'
          }
        }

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
  .post(
    '/:id/image',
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

        // @ts-ignore - Elysia handles multipart/form-data automatically
        const file = body.image
        
        if (!file) {
          set.status = 400
          return {
            success: false,
            message: 'No image file provided'
          }
        }

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
        if (!allowedTypes.includes(file.type)) {
          set.status = 400
          return {
            success: false,
            message: 'Invalid file type. Only JPEG, PNG, and WebP are allowed'
          }
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024
        if (file.size > maxSize) {
          set.status = 400
          return {
            success: false,
            message: 'File size too large. Maximum size is 5MB'
          }
        }

        const imageUrl = await ProductService.uploadImage(productId, file)

        return {
          success: true,
          data: { imageUrl },
          message: 'Image uploaded successfully'
        }
      } catch (error) {
        set.status = 500
        return {
          success: false,
          message: 'Failed to upload image',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    },
    {
      detail: {
        summary: 'Upload Product Image',
        description: 'Upload an image for a product (Admin only)',
        tags: ['Products'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  image: {
                    type: 'string',
                    format: 'binary',
                    description: 'Product image file (JPEG, PNG, WebP, max 5MB)'
                  }
                },
                required: ['image']
              }
            }
          }
        }
      }
    }
  )