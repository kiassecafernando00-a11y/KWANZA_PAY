const { Client } = require('pg');

const passwords = ['postgres', 'admin', 'root', '123456', 'password', '1234', 'masterkey'];

async function testConnection() {
    for (const password of passwords) {
        const client = new Client({
            user: 'postgres',
            host: 'localhost',
            database: 'postgres', // Connect to default db first
            password: password,
            port: 5432,
        });

        try {
            await client.connect();
            console.log(`SUCCESS: Password found: "${password}"`);
            await client.end();
            process.exit(0);
        } catch (err) {
            // console.log(`Failed with: ${password}`);
        }
    }
    console.log("FAILURE: No password worked.");
    process.exit(1);
}

testConnection();
