import { Context } from 'elysia'
import type { AuthUser } from '@/plugins/auth'

// Extended context types for better type safety
export interface AuthContext {
  user: AuthUser
  set: Context['set']
}

export interface JWTContext {
  jwt: {
    sign: (payload: any) => Promise<string>
    verify: (token: string) => Promise<any>
  }
  set: Context['set']
}

export interface RequestContext {
  body: any
  params: Record<string, string>
  query: Record<string, string | undefined>
  headers: Record<string, string | undefined>
  set: Context['set']
}

export interface ErrorContext {
  code: string
  error: Error
  set: Context['set']
}