import { prisma } from '@/utils/database'
import { Static } from '@sinclair/typebox'
import { ProductSchema, ProductUpdateSchema, ProductQuerySchema } from './model'

export type ProductRequest = Static<typeof ProductSchema>
export type ProductUpdateRequest = Static<typeof ProductUpdateSchema>
export type ProductQuery = Static<typeof ProductQuerySchema>

export interface ProductResponse {
  id: number
  name: string
  price: number
  stock: number
  category: string
  imageUrl: string | null
  createdAt: string
  updatedAt: string
}

export abstract class ProductService {
  static async findAll(query: ProductQuery): Promise<ProductResponse[]> {
    const { q, category } = query

    const where: any = {}
    
    if (q) {
      where.name = {
        contains: q,
        mode: 'insensitive'
      }
    }
    
    if (category) {
      where.category = category
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    })

    return products.map((product: {
      id: number
      name: string
      price: number
      stock: number
      category: string
      imageUrl: string | null
      createdAt: Date
      updatedAt: Date
    }) => ({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock: product.stock,
      category: product.category,
      imageUrl: product.imageUrl,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString()
    }))
  }

  static async findById(id: number): Promise<ProductResponse | null> {
    const product = await prisma.product.findUnique({
      where: { id }
    })

    if (!product) {
      return null
    }

    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock: product.stock,
      category: product.category,
      imageUrl: product.imageUrl,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString()
    }
  }

  static async create(data: ProductRequest): Promise<ProductResponse> {
    const product = await prisma.product.create({
      data: {
        name: data.name,
        price: data.price,
        stock: data.stock,
        category: data.category,
        imageUrl: data.imageUrl || null
      }
    })

    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock: product.stock,
      category: product.category,
      imageUrl: product.imageUrl,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString()
    }
  }

  static async update(id: number, data: ProductUpdateRequest): Promise<ProductResponse | null> {
    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id }
    })

    if (!existingProduct) {
      return null
    }

    // Build update data
    const updateData: any = {}
    if (data.name !== undefined) updateData.name = data.name
    if (data.price !== undefined) updateData.price = data.price
    if (data.stock !== undefined) updateData.stock = data.stock
    if (data.category !== undefined) updateData.category = data.category
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl

    const product = await prisma.product.update({
      where: { id },
      data: updateData
    })

    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock: product.stock,
      category: product.category,
      imageUrl: product.imageUrl,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString()
    }
  }

  static async delete(id: number): Promise<boolean> {
    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id }
    })

    if (!existingProduct) {
      return false
    }

    await prisma.product.delete({
      where: { id }
    })

    return true
  }
}