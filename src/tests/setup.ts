// Jest setup file
import dotenv from 'dotenv';

// Load environment variables for testing
dotenv.config({ path: '.env.test' });

// Set default test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '3001'; // Use different port for tests to avoid conflicts

// Console log to indicate setup is running
console.log('Jest setup completed - Test environment configured');

// Handle uncaught exceptions in tests
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception in tests:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection in tests:', promise, 'reason:', reason);
}); 