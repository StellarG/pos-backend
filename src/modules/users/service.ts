import { prisma } from '@/utils/database'
import { hashPassword } from '@/utils/bcrypt'
import { Static } from '@sinclair/typebox'
import { UserCreateSchema } from './model'

export type UserCreateRequest = Static<typeof UserCreateSchema>

export interface UserResponse {
  id: number
  username: string
  role: string
  createdAt: string
  updatedAt: string
}

export abstract class UserService {
  static async findAll(): Promise<UserResponse[]> {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return users.map((user: {
      id: number
      username: string
      role: string
      createdAt: Date
      updatedAt: Date
    }) => ({
      id: user.id,
      username: user.username,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString()
    }))
  }

  static async create(data: UserCreateRequest): Promise<UserResponse> {
    const { username, password, role } = data

    // Check if username already exists
    const existingUser = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUser) {
      throw new Error('Username already exists')
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role
      },
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })

    return {
      id: user.id,
      username: user.username,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString()
    }
  }
}