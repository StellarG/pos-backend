import { Type } from '@sinclair/typebox'

export const UserCreateSchema = Type.Object({
  username: Type.String({ minLength: 1 }),
  password: Type.String({ minLength: 6 }),
  role: Type.Union([Type.Literal('ADMIN'), Type.Literal('CASHIER')])
})