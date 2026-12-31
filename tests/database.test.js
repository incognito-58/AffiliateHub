const test = require("node:test");
const assert = require("node:assert/strict");

const db = require("../src/config/database");

test("SQLite database connection works", () => {
    const result = db.prepare("SELECT 1 AS value").get();

    assert.equal(result.value, 1);
});

test("Required database tables exist", () => {
    const tables = db.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
    `).all().map(row => row.name);

    for (const table of [
        "categories",
        "products",
        "merchants",
        "merchant_offers"
    ]) {
        assert.ok(
            tables.includes(table),
            `Missing database table: ${table}`
        );
    }
});

test("All eight demonstration products are stored", () => {
    const result = db.prepare(`
        SELECT COUNT(*) AS total
        FROM products
        WHERE is_active = 1
    `).get();

    assert.equal(result.total, 8);
});

test("All four product categories are stored", () => {
    const result = db.prepare(`
        SELECT COUNT(*) AS total
        FROM categories
    `).get();

    assert.equal(result.total, 4);
});

test("Products are connected to valid categories", () => {
    const result = db.prepare(`
        SELECT COUNT(*) AS total
        FROM products p
        INNER JOIN categories c
            ON c.id = p.category_id
    `).get();

    assert.equal(result.total, 8);
});

test("Demonstration products are marked correctly", () => {
    const result = db.prepare(`
        SELECT COUNT(*) AS total
        FROM products
        WHERE is_demo = 1
    `).get();

    assert.equal(result.total, 8);
});

test("SQLite foreign-key protection is enabled", () => {
    const result = db.prepare(
        "PRAGMA foreign_keys"
    ).get();

    assert.equal(result.foreign_keys, 1);
});