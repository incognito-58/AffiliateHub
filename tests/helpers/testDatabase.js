const { newDb } = require("pg-mem");

const categories = [
    { name: "Technology", slug: "technology" },
    { name: "Fashion", slug: "fashion" },
    { name: "Home & Living", slug: "home-living" },
    { name: "Beauty", slug: "beauty" }
];

const products = [
    {
        name: "Apple iPhone 15",
        slug: "apple-iphone-15",
        category: "Technology",
        price: 799,
        description: "Apple smartphone with advanced camera.",
        features: ["Camera", "OLED display"]
    },
    {
        name: "Samsung Galaxy Watch",
        slug: "samsung-galaxy-watch",
        category: "Technology",
        price: 199,
        description: "Smart watch for everyday fitness tracking.",
        features: ["Fitness tracking", "Notifications"]
    },
    {
        name: "Classic Wristwatch",
        slug: "classic-wristwatch",
        category: "Fashion",
        price: 49,
        description: "Traditional wristwatch with leather strap.",
        features: ["Leather strap", "Quartz movement"]
    },
    {
        name: "Wireless Headphones",
        slug: "wireless-headphones",
        category: "Technology",
        price: 89,
        description: "Wireless audio headphones.",
        features: ["Bluetooth", "Noise reduction"]
    },
    {
        name: "Cotton T-Shirt",
        slug: "cotton-t-shirt",
        category: "Fashion",
        price: 19,
        description: "Comfortable everyday cotton clothing.",
        features: ["Cotton", "Regular fit"]
    },
    {
        name: "Modern Desk Lamp",
        slug: "modern-desk-lamp",
        category: "Home & Living",
        price: 35,
        description: "LED lamp for home and office.",
        features: ["LED", "Adjustable"]
    },
    {
        name: "Facial Moisturizer",
        slug: "facial-moisturizer",
        category: "Beauty",
        price: 25,
        description: "Daily facial skin moisturizer.",
        features: ["Hydration", "Daily care"]
    },
    {
        name: "Bluetooth Speaker",
        slug: "bluetooth-speaker",
        category: "Technology",
        price: 59,
        description: "Portable Bluetooth music speaker.",
        features: ["Bluetooth", "Portable"]
    }
];

async function createTestDatabase() {
    const db = newDb({
        autoCreateForeignKeyIndices: true
    });

    const adapter = db.adapters.createPg();
    const pool = new adapter.Pool();

    await pool.query(`
        CREATE TABLE categories (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL UNIQUE,
            slug TEXT NOT NULL UNIQUE
        );

        CREATE TABLE products (
            id SERIAL PRIMARY KEY,
            category_id INTEGER NOT NULL REFERENCES categories(id),
            name TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            description TEXT NOT NULL,
            image_url TEXT,
            demo_price NUMERIC(12, 2) NOT NULL CHECK (demo_price >= 0),
            demo_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
            rating NUMERIC(3, 2),
            features_json JSONB NOT NULL DEFAULT '[]'::jsonb,
            is_demo BOOLEAN NOT NULL DEFAULT TRUE,
            is_active BOOLEAN NOT NULL DEFAULT TRUE
        );

        CREATE TABLE merchants (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL UNIQUE,
            slug TEXT NOT NULL UNIQUE,
            website_url TEXT,
            is_active BOOLEAN NOT NULL DEFAULT TRUE
        );

        CREATE TABLE merchant_offers (
            id SERIAL PRIMARY KEY,
            product_id INTEGER NOT NULL REFERENCES products(id),
            merchant_id INTEGER NOT NULL REFERENCES merchants(id),
            price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
            currency VARCHAR(3) NOT NULL,
            product_url TEXT NOT NULL,
            affiliate_url TEXT,
            availability TEXT NOT NULL DEFAULT 'unknown'
        );
    `);

    const categoryIds = new Map();

    for (const category of categories) {
        const result = await pool.query(`
            INSERT INTO categories (name, slug)
            VALUES ($1, $2)
            RETURNING id
        `, [category.name, category.slug]);

        categoryIds.set(category.name, result.rows[0].id);
    }

    for (const product of products) {
        await pool.query(`
            INSERT INTO products (
                category_id,
                name,
                slug,
                description,
                demo_price,
                demo_currency,
                rating,
                features_json,
                is_demo,
                is_active
            )
            VALUES ($1, $2, $3, $4, $5, 'USD', 4.5, $6, TRUE, TRUE)
        `, [
            categoryIds.get(product.category),
            product.name,
            product.slug,
            product.description,
            product.price,
            JSON.stringify(product.features)
        ]);
    }

    return { db, pool };
}

module.exports = {
    createTestDatabase
};