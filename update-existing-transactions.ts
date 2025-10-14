#!/usr/bin/env bun

import { prisma } from './src/utils/database.ts'

async function updateExistingTransactions() {
  console.log('🔄 Updating existing transactions with subtotal values...')
  
  try {
    // Get all transactions
    const transactions = await prisma.transaction.findMany({
      include: {
        items: true
      }
    })
    
    console.log(`Found ${transactions.length} transactions to update`)
    
    for (const transaction of transactions) {
      // Calculate subtotal from items (assuming totalAmount was the subtotal)
      const subtotal = transaction.totalAmount
      const taxAmount = 0 // No tax for existing transactions
      const taxRate = 0
      
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          subtotal: subtotal,
          taxAmount: taxAmount,
          taxRate: taxRate
        }
      })
      
      console.log(`✅ Updated transaction ${transaction.id}: subtotal=${subtotal}`)
    }
    
    console.log('🎉 All existing transactions updated successfully!')
    
  } catch (error) {
    console.error('❌ Error updating transactions:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateExistingTransactions()