import { swagger } from '@elysiajs/swagger'

export const swaggerPlugin = swagger({
  documentation: {
    info: {
      title: 'POS Backend API',
      description: `
# Point of Sales (POS) Backend API

A comprehensive RESTful API for Point of Sales applications built with ElysiaJS.

## Features
- **Authentication**: JWT-based authentication with role-based access control
- **Product Management**: CRUD operations for products with search and filtering
- **Transaction Processing**: Create transactions with automatic stock deduction
- **User Management**: Admin-only user creation and management
- **Stock Management**: Automatic inventory tracking

## Authentication
This API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:
\`\`\`
Authorization: Bearer <your-jwt-token>
\`\`\`

## Roles
- **ADMIN**: Full access to all endpoints
- **CASHIER**: Access to transactions and product viewing only

## Getting Started
1. Login with your credentials to get a JWT token
2. Include the token in all subsequent requests
3. Use the available endpoints based on your role
      `,
      version: '1.0.0',
      contact: {
        name: 'POS Backend Team',
        email: 'support@pos-backend.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server'
      },
      {
        url: 'https://api.pos-backend.com',
        description: 'Production server'
      }
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization endpoints'
      },
      {
        name: 'Products',
        description: 'Product management endpoints'
      },
      {
        name: 'Transactions',
        description: 'Transaction processing and history endpoints'
      },
      {
        name: 'Users',
        description: 'User management endpoints (Admin only)'
      },
      {
        name: 'System',
        description: 'System health and status endpoints'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            username: { type: 'string', example: 'admin' },
            role: { type: 'string', enum: ['ADMIN', 'CASHIER'], example: 'ADMIN' }
          }
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Coca Cola' },
            price: { type: 'number', format: 'decimal', example: 2.50 },
            stock: { type: 'integer', example: 100 },
            category: { type: 'string', example: 'Beverages' },
            imageUrl: { type: 'string', example: 'https://example.com/coca-cola.jpg' }
          }
        },
        Transaction: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            totalAmount: { type: 'number', format: 'decimal', example: 25.50 },
            createdAt: { type: 'string', format: 'date-time' },
            userId: { type: 'integer', example: 1 },
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/TransactionItem' }
            }
          }
        },
        TransactionItem: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            quantity: { type: 'integer', example: 2 },
            priceAtTimeOfSale: { type: 'number', format: 'decimal', example: 2.50 },
            productId: { type: 'integer', example: 1 },
            product: { $ref: '#/components/schemas/Product' }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation successful' },
            data: { type: 'object' }
          }
        },
        ApiError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'An error occurred' },
            error: { type: 'string', example: 'Detailed error message' }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  exclude: ['/swagger', '/swagger/json']
})