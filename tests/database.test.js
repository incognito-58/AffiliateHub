const test = require("node:test");
const assert = require("node:assert/strict");

const { createTestDatabase } = require("./helpers/testDatabase");

let db;
let pool;

test.before(async () => {
    const database = await createTestDatabase();

    db = database.db;
    pool = database.pool;
});

test.after(async () => {
    if (pool) {
        await pool.end();
    }
});

test("PostgreSQL-compatible database connection works", async () => {
    const result = await pool.query("SELECT 1 AS value");

    assert.equal(Number(result.rows[0].value), 1);
});

test("Required database tables exist", () => {
    for (const table of [
        "categories",
        "products",
        "merchants",
        "merchant_offers"
    ]) {
        assert.doesNotThrow(
            () => db.public.getTable(table),
            `Missing database table: ${table}`
        );
    }
});

test("All eight demonstration products are stored", async () => {
    const result = await pool.query(`
        SELECT COUNT(*) AS total
        FROM products
        WHERE is_active = TRUE
    `);

    assert.equal(Number(result.rows[0].total), 8);
});

test("All four product categories are stored", async () => {
    const result = await pool.query(`
        SELECT COUNT(*) AS total
        FROM categories
    `);

    assert.equal(Number(result.rows[0].total), 4);
});

test("Products are connected to valid categories", async () => {
    const result = await pool.query(`
        SELECT COUNT(*) AS total
        FROM products p
        INNER JOIN categories c
            ON c.id = p.category_id
    `);

    assert.equal(Number(result.rows[0].total), 8);
});

test("Demonstration products are marked correctly", async () => {
    const result = await pool.query(`
        SELECT COUNT(*) AS total
        FROM products
        WHERE is_demo = TRUE
    `);

    assert.equal(Number(result.rows[0].total), 8);
});

test("Foreign-key protection prevents invalid product categories", async () => {
    await assert.rejects(
        pool.query(`
            INSERT INTO products (
                category_id,
                name,
                slug,
                description,
                demo_price
            )
            VALUES (99999, 'Invalid Product', 'invalid-product', 'Test', 10)
        `)
    );
});