import { prisma } from './database'
import { hashPassword } from './bcrypt'

async function main() {
  console.log('🌱 Starting database seeding...')

  try {
    // Create admin user
    const adminPasswordHash = await hashPassword('password123')
    const admin = await prisma.user.upsert({
      where: { username: 'admin' },
      update: {},
      create: {
        username: 'admin',
        password: adminPasswordHash,
        role: 'ADMIN'
      }
    })

    // Create cashier user
    const cashierPasswordHash = await hashPassword('password123')
    const cashier = await prisma.user.upsert({
      where: { username: 'cashier' },
      update: {},
      create: {
        username: 'cashier',
        password: cashierPasswordHash,
        role: 'CASHIER'
      }
    })

    // Create sample products
    const products = [
      {
      name: 'Coca Cola 330ml',
      price: 40000,
      stock: 100,
      category: 'Beverages',
      imageUrl: 'https://example.com/cocacola.jpg'
      },
      {
      name: 'Bread Loaf',
      price: 63000,
      stock: 50,
      category: 'Bakery',
      imageUrl: 'https://example.com/bread.jpg'
      },
      {
      name: 'Milk 1L',
      price: 67000,
      stock: 75,
      category: 'Dairy',
      imageUrl: 'https://example.com/milk.jpg'
      },
      {
      name: 'Chocolate Bar',
      price: 31000,
      stock: 200,
      category: 'Snacks',
      imageUrl: 'https://example.com/chocolate.jpg'
      },
      {
      name: 'Apple 1kg',
      price: 95000,
      stock: 30,
      category: 'Fruits',
      imageUrl: 'https://example.com/apple.jpg'
      }
    ]

    for (const productData of products) {
      const existingProduct = await prisma.product.findFirst({
        where: { name: productData.name }
      })
      
      if (!existingProduct) {
        await prisma.product.create({
          data: productData
        })
      }
    }

    console.log('✅ Database seeded successfully!')
    console.log(`👨‍💼 Admin user: username='admin', password='admin123'`)
    console.log(`👨‍💻 Cashier user: username='cashier', password='cashier123'`)
    console.log(`📦 Created ${products.length} sample products`)

  } catch (error) {
    console.error('❌ Error seeding database:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })