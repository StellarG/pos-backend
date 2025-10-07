import { Type } from '@sinclair/typebox'

// Transaction schemas
export const TransactionItemSchema = Type.Object({
  productId: Type.Integer({ minimum: 1 }),
  quantity: Type.Integer({ minimum: 1 }),
  priceAtTimeOfSale: Type.Number({ minimum: 0 })
})

export const TransactionSchema = Type.Object({
  items: Type.Array(TransactionItemSchema, { minItems: 1 })
})

export const TransactionQuerySchema = Type.Object({
  startDate: Type.Optional(Type.String()),
  endDate: Type.Optional(Type.String())
})