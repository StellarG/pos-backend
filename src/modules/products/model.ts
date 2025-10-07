import { Type } from '@sinclair/typebox'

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