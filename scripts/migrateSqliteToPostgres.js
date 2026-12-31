require("dotenv").config();

const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { pool, closePool } = require("../src/config/postgres");

const sqlitePath = path.join(
    process.cwd(),
    "database",
    "affiliatehub.sqlite"
);

const tableNames = [
    "categories",
    "products",
    "merchants",
    "merchant_offers"
];

function readRows(db, table) {
    return db.prepare(`SELECT * FROM ${table} ORDER BY id ASC`).all();
}

async function getCounts(client) {
    const counts = {};

    for (const table of tableNames) {
        const result = await client.query(
            `SELECT COUNT(*)::integer AS total FROM ${table}`
        );

        counts[table] = result.rows[0].total;
    }

    return counts;
}

async function insertRows(client, table, columns, rows, transform = row => row) {
    let inserted = 0;

    for (const originalRow of rows) {
        const row = transform(originalRow);

        const values = columns.map(column => row[column]);

        const placeholders = columns.map(
            (_, index) => `$${index + 1}`
        );

        const sql = `
            INSERT INTO ${table} (${columns.join(", ")})
            VALUES (${placeholders.join(", ")})
        `;

        await client.query(sql, values);
        inserted++;
    }

    return inserted;
}

async function resetSequence(client, table) {
    await client.query(`
        SELECT setval(
            pg_get_serial_sequence('${table}', 'id'),
            COALESCE(MAX(id), 1),
            COUNT(*) > 0
        )
        FROM ${table}
    `);
}

async function main() {
    let sqlite;
    let client;
    let transactionStarted = false;

    try {
        console.log("\n===== CHECKING SQLITE SOURCE =====");

        if (!require("node:fs").existsSync(sqlitePath)) {
            throw new Error(`SQLite database not found: ${sqlitePath}`);
        }

        sqlite = new DatabaseSync(sqlitePath, {
            readOnly: true
        });

        sqlite.exec("PRAGMA query_only = ON;");

        const sourceData = {};

        for (const table of tableNames) {
            sourceData[table] = readRows(sqlite, table);
            console.log(`${table}: ${sourceData[table].length} source records`);
        }

        console.log("\n===== CHECKING NEON DESTINATION =====");

        client = await pool.connect();

        const before = await getCounts(client);

        for (const table of tableNames) {
            console.log(`${table}: ${before[table]} existing records`);
        }

        const existingRecords = Object.values(before).reduce(
            (total, count) => total + count,
            0
        );

        if (existingRecords > 0) {
            throw new Error(
                "Migration stopped safely: Neon already contains records. " +
                "No destination records were modified."
            );
        }

        console.log("\nNeon destination is empty. Migration can proceed.");

        await client.query("BEGIN");
        transactionStarted = true;

        console.log("\n===== MIGRATING CATEGORIES =====");

        const categoryCount = await insertRows(
            client,
            "categories",
            ["id", "name", "slug", "created_at"],
            sourceData.categories
        );

        console.log("Categories migrated:", categoryCount);

        console.log("\n===== MIGRATING PRODUCTS =====");

        const productCount = await insertRows(
            client,
            "products",
            [
                "id",
                "category_id",
                "name",
                "slug",
                "description",
                "image_url",
                "demo_price",
                "demo_currency",
                "rating",
                "features_json",
                "is_demo",
                "is_active",
                "created_at",
                "updated_at"
            ],
            sourceData.products,
            row => ({
                ...row,
                features_json: JSON.stringify(JSON.parse(row.features_json || "[]")),
                is_demo: Boolean(row.is_demo),
                is_active: Boolean(row.is_active)
            })
        );

        console.log("Products migrated:", productCount);

        console.log("\n===== MIGRATING MERCHANTS =====");

        const merchantCount = await insertRows(
            client,
            "merchants",
            [
                "id",
                "name",
                "slug",
                "website_url",
                "is_active",
                "created_at",
                "updated_at"
            ],
            sourceData.merchants,
            row => ({
                ...row,
                is_active: Boolean(row.is_active)
            })
        );

        console.log("Merchants migrated:", merchantCount);

        console.log("\n===== MIGRATING MERCHANT OFFERS =====");

        const offerCount = await insertRows(
            client,
            "merchant_offers",
            [
                "id",
                "product_id",
                "merchant_id",
                "price",
                "currency",
                "product_url",
                "affiliate_url",
                "availability",
                "last_checked_at",
                "created_at",
                "updated_at"
            ],
            sourceData.merchant_offers
        );

        console.log("Offers migrated:", offerCount);

        console.log("\n===== RESETTING ID SEQUENCES =====");

        for (const table of tableNames) {
            await resetSequence(client, table);
            console.log("Sequence ready:", table);
        }

        await client.query("COMMIT");
        transactionStarted = false;

        console.log("\n===== VERIFYING MIGRATION =====");

        const after = await getCounts(client);

        for (const table of tableNames) {
            const expected = sourceData[table].length;
            const actual = after[table];

            console.log(`${table}: ${actual} records (expected ${expected})`);

            if (actual !== expected) {
                throw new Error(
                    `Verification failed for ${table}: expected ${expected}, found ${actual}.`
                );
            }
        }

        console.log("\nSUCCESS: All source records were migrated and verified.");
        console.log("The original SQLite database was not modified.");
    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
                console.log("\nMigration transaction rolled back.");
            } catch (rollbackError) {
                console.error("Rollback error:", rollbackError.message);
            }
        }

        console.error("\nMIGRATION FAILED:");
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        if (sqlite) {
            sqlite.close();
        }

        if (client) {
            client.release();
        }

        await closePool();
    }
}

main();