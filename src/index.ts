import { Elysia } from 'elysia'
import { cors } from '@elysiajs/cors'
import { staticPlugin } from '@elysiajs/static'
import { errorPlugin } from '@/plugins/error'
import { swaggerPlugin } from '@/plugins/swagger'
import { authModule } from '@/modules/auth'
import { productsModule } from '@/modules/products'
import { transactionsModule } from '@/modules/transactions'
import { usersModule } from '@/modules/users'

const app = new Elysia()
  .use(cors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://localhost:5174'
    ],
    credentials: true
  }))
  .use(staticPlugin({
    assets: 'uploads',
    prefix: '/uploads'
  }))
  .use(swaggerPlugin)
  .use(errorPlugin)
  .get('/', () => ({
    success: true,
    message: 'POS Backend API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      transactions: '/api/transactions',
      users: '/api/users'
    }
  }), {
    detail: {
      summary: 'API Status',
      description: 'Get API status and available endpoints',
      tags: ['System'],
      responses: {
        '200': {
          description: 'API status information',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'POS Backend API is running!' },
                  version: { type: 'string', example: '1.0.0' },
                  endpoints: {
                    type: 'object',
                    properties: {
                      auth: { type: 'string', example: '/api/auth' },
                      products: { type: 'string', example: '/api/products' },
                      transactions: { type: 'string', example: '/api/transactions' },
                      users: { type: 'string', example: '/api/users' }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  })
  .get('/health', () => ({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString()
  }), {
    detail: {
      summary: 'Health Check',
      description: 'Check server health status',
      tags: ['System'],
      responses: {
        '200': {
          description: 'Server health status',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Server is healthy' },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get('/docs', () => ({
    success: true,
    message: 'POS Backend API Documentation',
    documentation: {
      swagger: '/swagger',
      openapi: '/swagger/json',
      endpoints: {
        'POST /api/auth/login': 'User authentication',
        'GET /api/auth/me': 'Get current user info',
        'GET /api/products': 'List all products',
        'POST /api/products': 'Create product (Admin only)',
        'PUT /api/products/:id': 'Update product (Admin only)',
        'DELETE /api/products/:id': 'Delete product (Admin only)',
        'POST /api/transactions': 'Create transaction',
        'GET /api/transactions': 'Get transaction history',
        'GET /api/users': 'List users (Admin only)',
        'POST /api/users': 'Create user (Admin only)'
      }
    }
  }), {
    detail: {
      summary: 'API Documentation',
      description: 'Get API documentation links and endpoint information',
      tags: ['System']
    }
  })
  .use(authModule)
  .use(productsModule)
  .use(transactionsModule)
  .use(usersModule)
  .listen(process.env.PORT || 3001)

console.log(
  `🦊 POS Backend is running at http://localhost:${app.server?.port || 3001}`
)
console.log(
  `📚 Swagger documentation available at http://localhost:${app.server?.port || 3001}/swagger`
)