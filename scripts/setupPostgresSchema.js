require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");
const { pool, closePool } = require("../src/config/postgres");

async function main() {
    try {
        console.log("\n===== CREATING NEON DATABASE STRUCTURE =====");

        const schemaPath = path.join(
            process.cwd(),
            "database",
            "postgres-schema.sql"
        );

        const schema = fs.readFileSync(schemaPath, "utf8");

        await pool.query(schema);

        console.log("PostgreSQL schema applied successfully.");

        const database = await pool.query(
            "SELECT current_database() AS database, current_user AS role"
        );

        console.log("\n===== CONNECTED DATABASE =====");
        console.log("Database:", database.rows[0].database);
        console.log("Role:", database.rows[0].role);

        const result = await pool.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = current_schema()
              AND table_type = 'BASE TABLE'
              AND table_name = ANY($1::text[])
            ORDER BY table_name
        `, [[
            "categories",
            "products",
            "merchants",
            "merchant_offers"
        ]]);

        console.log("\n===== VERIFIED TABLES =====");

        for (const row of result.rows) {
            console.log("OK:", row.table_name);
        }

        if (result.rows.length !== 4) {
            throw new Error(
                `Expected 4 tables, found ${result.rows.length}.`
            );
        }

        console.log("\nAll four PostgreSQL tables are ready.");
    } catch (error) {
        console.error("\nDATABASE SETUP FAILED:");
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await closePool();
    }
}

main();