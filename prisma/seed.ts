import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data in correct order (due to foreign key constraints)
  console.log('🧹 Cleaning existing data...')
  await prisma.transactionItem.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.product.deleteMany()
  await prisma.user.deleteMany()

  // Create users
  console.log('👥 Creating users...')
  const hashedPassword = await bcrypt.hash('password123', 10)
  
  const adminUser = await prisma.user.create({
    data: {
      username: 'admin',
      password: hashedPassword,
      role: 'ADMIN'
    }
  })

  const cashierUser = await prisma.user.create({
    data: {
      username: 'cashier',
      password: hashedPassword,
      role: 'CASHIER'
    }
  })

  const cashier2User = await prisma.user.create({
    data: {
      username: 'cashier2',
      password: hashedPassword,
      role: 'CASHIER'
    }
  })

  console.log(`✅ Created ${[adminUser, cashierUser, cashier2User].length} users`)

  // Create products
  console.log('📦 Creating products...')
  const products = await Promise.all([
    // Beverages
    prisma.product.create({
      data: {
        name: 'Coca Cola 330ml',
        price: 2.50,
        stock: 100,
        category: 'Beverages',
        imageUrl: 'https://example.com/coca-cola.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Pepsi 330ml',
        price: 2.25,
        stock: 80,
        category: 'Beverages',
        imageUrl: 'https://example.com/pepsi.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Sprite 330ml',
        price: 2.50,
        stock: 75,
        category: 'Beverages',
        imageUrl: 'https://example.com/sprite.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Orange Juice 500ml',
        price: 3.75,
        stock: 50,
        category: 'Beverages',
        imageUrl: 'https://example.com/orange-juice.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Bottled Water 500ml',
        price: 1.25,
        stock: 200,
        category: 'Beverages',
        imageUrl: 'https://example.com/water.jpg'
      }
    }),

    // Snacks
    prisma.product.create({
      data: {
        name: 'Potato Chips Original',
        price: 1.99,
        stock: 60,
        category: 'Snacks',
        imageUrl: 'https://example.com/chips-original.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Potato Chips BBQ',
        price: 1.99,
        stock: 45,
        category: 'Snacks',
        imageUrl: 'https://example.com/chips-bbq.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Chocolate Bar',
        price: 2.75,
        stock: 90,
        category: 'Snacks',
        imageUrl: 'https://example.com/chocolate-bar.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Granola Bar',
        price: 1.50,
        stock: 70,
        category: 'Snacks',
        imageUrl: 'https://example.com/granola-bar.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Mixed Nuts 100g',
        price: 4.25,
        stock: 35,
        category: 'Snacks',
        imageUrl: 'https://example.com/mixed-nuts.jpg'
      }
    }),

    // Dairy & Frozen
    prisma.product.create({
      data: {
        name: 'Milk 1L',
        price: 3.99,
        stock: 40,
        category: 'Dairy',
        imageUrl: 'https://example.com/milk.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Yogurt Strawberry',
        price: 1.75,
        stock: 65,
        category: 'Dairy',
        imageUrl: 'https://example.com/yogurt-strawberry.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Ice Cream Vanilla 500ml',
        price: 5.50,
        stock: 25,
        category: 'Frozen',
        imageUrl: 'https://example.com/ice-cream-vanilla.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Frozen Pizza Margherita',
        price: 8.99,
        stock: 20,
        category: 'Frozen',
        imageUrl: 'https://example.com/frozen-pizza.jpg'
      }
    }),

    // Household
    prisma.product.create({
      data: {
        name: 'Toilet Paper 4-pack',
        price: 6.99,
        stock: 30,
        category: 'Household',
        imageUrl: 'https://example.com/toilet-paper.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Dish Soap 500ml',
        price: 3.25,
        stock: 40,
        category: 'Household',
        imageUrl: 'https://example.com/dish-soap.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Paper Towels',
        price: 4.50,
        stock: 35,
        category: 'Household',
        imageUrl: 'https://example.com/paper-towels.jpg'
      }
    }),

    // Electronics
    prisma.product.create({
      data: {
        name: 'AA Batteries 4-pack',
        price: 7.99,
        stock: 25,
        category: 'Electronics',
        imageUrl: 'https://example.com/aa-batteries.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Phone Charger Cable',
        price: 12.99,
        stock: 15,
        category: 'Electronics',
        imageUrl: 'https://example.com/phone-charger.jpg'
      }
    }),
    prisma.product.create({
      data: {
        name: 'Earbuds',
        price: 24.99,
        stock: 10,
        category: 'Electronics',
        imageUrl: 'https://example.com/earbuds.jpg'
      }
    })
  ])

  console.log(`✅ Created ${products.length} products`)

  // Create sample transactions
  console.log('💰 Creating sample transactions...')
  
  // Transaction 1: Small purchase by cashier
  const transaction1 = await prisma.transaction.create({
    data: {
      totalAmount: 7.25,
      userId: cashierUser.id,
      items: {
        create: [
          {
            productId: products[0].id, // Coca Cola
            quantity: 2,
            priceAtTimeOfSale: 2.50
          },
          {
            productId: products[5].id, // Potato Chips
            quantity: 1,
            priceAtTimeOfSale: 1.99
          }
        ]
      }
    },
    include: {
      items: true
    }
  })

  // Transaction 2: Larger purchase
  const transaction2 = await prisma.transaction.create({
    data: {
      totalAmount: 23.48,
      userId: cashier2User.id,
      items: {
        create: [
          {
            productId: products[10].id, // Milk
            quantity: 2,
            priceAtTimeOfSale: 3.99
          },
          {
            productId: products[7].id, // Chocolate Bar
            quantity: 3,
            priceAtTimeOfSale: 2.75
          },
          {
            productId: products[14].id, // Toilet Paper
            quantity: 1,
            priceAtTimeOfSale: 6.99
          },
          {
            productId: products[4].id, // Water
            quantity: 2,
            priceAtTimeOfSale: 1.25
          }
        ]
      }
    },
    include: {
      items: true
    }
  })

  // Transaction 3: Electronics purchase
  const transaction3 = await prisma.transaction.create({
    data: {
      totalAmount: 45.97,
      userId: cashierUser.id,
      items: {
        create: [
          {
            productId: products[18].id, // Phone Charger
            quantity: 2,
            priceAtTimeOfSale: 12.99
          },
          {
            productId: products[19].id, // Earbuds
            quantity: 1,
            priceAtTimeOfSale: 24.99
          }
        ]
      }
    },
    include: {
      items: true
    }
  })

  console.log(`✅ Created ${[transaction1, transaction2, transaction3].length} sample transactions`)

  // Update product stock to reflect the transactions
  console.log('📊 Updating product stock after transactions...')
  await prisma.product.update({
    where: { id: products[0].id },
    data: { stock: { decrement: 2 } } // Coca Cola: 100 -> 98
  })
  await prisma.product.update({
    where: { id: products[5].id },
    data: { stock: { decrement: 1 } } // Potato Chips: 60 -> 59
  })
  await prisma.product.update({
    where: { id: products[10].id },
    data: { stock: { decrement: 2 } } // Milk: 40 -> 38
  })
  await prisma.product.update({
    where: { id: products[7].id },
    data: { stock: { decrement: 3 } } // Chocolate Bar: 90 -> 87
  })
  await prisma.product.update({
    where: { id: products[14].id },
    data: { stock: { decrement: 1 } } // Toilet Paper: 30 -> 29
  })
  await prisma.product.update({
    where: { id: products[4].id },
    data: { stock: { decrement: 2 } } // Water: 200 -> 198
  })
  await prisma.product.update({
    where: { id: products[18].id },
    data: { stock: { decrement: 2 } } // Phone Charger: 15 -> 13
  })
  await prisma.product.update({
    where: { id: products[19].id },
    data: { stock: { decrement: 1 } } // Earbuds: 10 -> 9
  })

  console.log('✅ Stock levels updated')

  console.log('\n🎉 Database seeding completed successfully!')
  console.log('\n📋 Summary:')
  console.log(`   👥 Users: 3 (1 admin, 2 cashiers)`)
  console.log(`   📦 Products: ${products.length} across 6 categories`)
  console.log(`   💰 Transactions: 3 with realistic purchase patterns`)
  console.log('\n🔑 Default Login Credentials:')
  console.log('   Admin: username="admin", password="password123"')
  console.log('   Cashier: username="cashier", password="password123"')
  console.log('   Cashier2: username="cashier2", password="password123"')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })