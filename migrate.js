import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config();

async function runMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  
  const db = drizzle(pool);
  
  try {
    console.log('Applying migration...');
    
    // Add product_details column to products table
    await pool.query('ALTER TABLE "products" ADD COLUMN "product_details" text');
    
    console.log('Migration applied successfully!');
    console.log('- product_details column added to products table');
    
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

runMigration();
