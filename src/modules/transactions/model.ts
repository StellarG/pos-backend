import { Type } from '@sinclair/typebox'

// Transaction schemas
export const TransactionItemSchema = Type.Object({
  productId: Type.Integer({ minimum: 1 }),
  quantity: Type.Integer({ minimum: 1 }),
  priceAtTimeOfSale: Type.Number({ minimum: 0 })
})

export const TransactionSchema = Type.Object({
  items: Type.Array(TransactionItemSchema, { minItems: 1 }),
  taxRate: Type.Optional(Type.Number({ minimum: 0, maximum: 1 })), // Optional tax rate (0-1, e.g., 0.11 for 11% PPN Indonesia)
  paymentType: Type.Optional(Type.Union([
    Type.Literal('CASH'),
    Type.Literal('CARD'),
    Type.Literal('DIGITAL_WALLET'),
    Type.Literal('QRCODE')
  ]))
})

export const TransactionQuerySchema = Type.Object({
  startDate: Type.Optional(Type.String()),
  endDate: Type.Optional(Type.String())
})