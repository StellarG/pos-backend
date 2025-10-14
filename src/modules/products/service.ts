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

    return products.map((product) => ({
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

    // Delete image file if exists
    if (existingProduct.imageUrl) {
      try {
        const fs = await import('fs')
        const path = await import('path')
        const imagePath = path.join(process.cwd(), existingProduct.imageUrl.replace(/^\//, ''))
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath)
        }
      } catch (error) {
        console.error('Failed to delete image file:', error)
      }
    }

    await prisma.product.delete({
      where: { id }
    })

    return true
  }

  static async uploadImage(productId: number, file: any): Promise<string> {
    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!product) {
      throw new Error('Product not found')
    }

    const fs = await import('fs')
    const path = await import('path')
    const crypto = await import('crypto')

    // Generate unique filename
    const fileExtension = file.name.split('.').pop()
    const uniqueName = `${crypto.randomBytes(16).toString('hex')}.${fileExtension}`
    const uploadDir = path.join(process.cwd(), 'uploads', 'products')
    const filePath = path.join(uploadDir, uniqueName)

    // Ensure uploads directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    // Delete old image if exists
    if (product.imageUrl) {
      try {
        const oldImagePath = path.join(process.cwd(), product.imageUrl.replace(/^\//, ''))
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath)
        }
      } catch (error) {
        console.error('Failed to delete old image:', error)
      }
    }

    // Write file to disk
    const buffer = await file.arrayBuffer()
    fs.writeFileSync(filePath, Buffer.from(buffer))

    // Update product with new image URL
    const imageUrl = `/uploads/products/${uniqueName}`
    await prisma.product.update({
      where: { id: productId },
      data: { imageUrl }
    })

    return imageUrl
  }
}