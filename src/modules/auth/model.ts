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

export const UserInfoSchema = Type.Object({
  id: Type.Number(),
  username: Type.String(),
  role: Type.Union([Type.Literal('ADMIN'), Type.Literal('CASHIER')]),
  createdAt: Type.String(),
  updatedAt: Type.String()
})

// Type exports
export type LoginRequest = Static<typeof LoginSchema>