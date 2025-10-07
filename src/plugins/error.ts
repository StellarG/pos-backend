import { Elysia } from 'elysia'

export const errorPlugin = new Elysia({ name: 'error-handler' })
  .onError(({ code, error, set }) => {
    console.error('Error:', error)
    
    if (code === 'VALIDATION') {
      set.status = 400
      return {
        success: false,
        message: 'Validation error',
        error: 'Invalid input data'
      }
    }
    
    if (code === 'NOT_FOUND') {
      set.status = 404
      return {
        success: false,
        message: 'Endpoint not found'
      }
    }
    
    set.status = 500
    return {
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? 'Server error occurred' : undefined
    }
  })