import { readFileSync } from 'fs';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432'),
    database: process.env.DATABASE_NAME || 'health_accessibility',
    user: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD,
});

async function setupDatabase() {
    try {
        console.log('🔧 Setting up database...');

        // Read and execute schema
        const schema = readFileSync('./src/models/schema.sql', 'utf-8');
        await pool.query(schema);

        console.log('✅ Database setup complete!');
        console.log('📊 Sample health facilities have been added.');
        console.log('\nNext steps:');
        console.log('1. Import your health facility data using: npm run db:import');
        console.log('2. (Optional) Set up OSM road network for routing');
        console.log('3. Start the server: npm run dev');

        process.exit(0);
    } catch (error) {
        console.error('❌ Database setup failed:', error);
        process.exit(1);
    }
}

setupDatabase();
