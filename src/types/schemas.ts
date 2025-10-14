import { Type, Static } from '@sinclair/typebox'

// Auth schemas
export const LoginSchema = Type.Object({
  username: Type.String({ minLength: 1 }),
  password: Type.String({ minLength: 1 })
})

export const AuthResponseSchema = Type.Object({
  success: Type.Boolean(),
  data: Type.Optional(Type.Object({
    token: Type.String(),
    user: Type.Object({
      id: Type.Number(),
      username: Type.String(),
      role: Type.Union([Type.Literal('ADMIN'), Type.Literal('CASHIER')])
    })
  })),
  message: Type.Optional(Type.String()),
  error: Type.Optional(Type.String())
})

export const UserResponseSchema = Type.Object({
  id: Type.Number(),
  username: Type.String(),
  role: Type.Union([Type.Literal('ADMIN'), Type.Literal('CASHIER')]),
  createdAt: Type.String(),
  updatedAt: Type.String()
})

// Product schemas
export const ProductSchema = Type.Object({
  name: Type.String({ minLength: 1 }),
  price: Type.Number({ minimum: 0 }),
  stock: Type.Integer({ minimum: 0 }),
  category: Type.String({ minLength: 1 }),
  imageUrl: Type.Optional(Type.String())
})

export const ProductUpdateSchema = Type.Object({
  name: Type.Optional(Type.String({ minLength: 1 })),
  price: Type.Optional(Type.Number({ minimum: 0 })),
  stock: Type.Optional(Type.Integer({ minimum: 0 })),
  category: Type.Optional(Type.String({ minLength: 1 })),
  imageUrl: Type.Optional(Type.String())
})

export const ProductResponseSchema = Type.Object({
  id: Type.Number(),
  name: Type.String(),
  price: Type.Number(),
  stock: Type.Integer(),
  category: Type.String(),
  imageUrl: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String(),
  updatedAt: Type.String()
})

export const ProductQuerySchema = Type.Object({
  q: Type.Optional(Type.String()),
  category: Type.Optional(Type.String())
})

// Transaction schemas
export const TransactionItemSchema = Type.Object({
  productId: Type.Integer({ minimum: 1 }),
  quantity: Type.Integer({ minimum: 1 }),
  priceAtTimeOfSale: Type.Number({ minimum: 0 })
})

export const TransactionSchema = Type.Object({
  items: Type.Array(TransactionItemSchema, { minItems: 1 })
})

export const TransactionResponseSchema = Type.Object({
  id: Type.Number(),
  totalAmount: Type.Number(),
  subtotal: Type.Number(),
  taxAmount: Type.Number(),
  taxRate: Type.Number(),
  paymentType: Type.Union([
    Type.Literal('CASH'),
    Type.Literal('CARD'),
    Type.Literal('DIGITAL_WALLET'),
    Type.Literal('QRCODE')
  ]),
  createdAt: Type.String(),
  userId: Type.Number(),
  user: Type.Object({
    id: Type.Number(),
    username: Type.String(),
    role: Type.Union([Type.Literal('ADMIN'), Type.Literal('CASHIER')])
  }),
  items: Type.Array(Type.Object({
    id: Type.Number(),
    quantity: Type.Integer(),
    priceAtTimeOfSale: Type.Number(),
    productId: Type.Number(),
    product: Type.Object({
      id: Type.Number(),
      name: Type.String(),
      category: Type.String()
    })
  }))
})

export const TransactionQuerySchema = Type.Object({
  startDate: Type.Optional(Type.String()),
  endDate: Type.Optional(Type.String())
})

// User management schemas
export const UserCreateSchema = Type.Object({
  username: Type.String({ minLength: 1 }),
  password: Type.String({ minLength: 6 }),
  role: Type.Union([Type.Literal('ADMIN'), Type.Literal('CASHIER')])
})

// Common response schemas
export const SuccessResponseSchema = Type.Object({
  success: Type.Literal(true),
  data: Type.Any(),
  message: Type.Optional(Type.String())
})

export const ErrorResponseSchema = Type.Object({
  success: Type.Literal(false),
  message: Type.String(),
  error: Type.Optional(Type.String())
})

// Type exports for TypeScript
export type LoginRequest = Static<typeof LoginSchema>
export type AuthResponse = Static<typeof AuthResponseSchema>
export type UserResponse = Static<typeof UserResponseSchema>

export type ProductRequest = Static<typeof ProductSchema>
export type ProductUpdateRequest = Static<typeof ProductUpdateSchema>
export type ProductResponse = Static<typeof ProductResponseSchema>
export type ProductQuery = Static<typeof ProductQuerySchema>

export type TransactionItemRequest = Static<typeof TransactionItemSchema>
export type TransactionRequest = Static<typeof TransactionSchema>
export type TransactionResponse = Static<typeof TransactionResponseSchema>
export type TransactionQuery = Static<typeof TransactionQuerySchema>

export type UserCreateRequest = Static<typeof UserCreateSchema>

export type SuccessResponse = Static<typeof SuccessResponseSchema>
export type ErrorResponse = Static<typeof ErrorResponseSchema>