const products = [
    {
        name: "Apple iPhone 15",
        slug: "apple-iphone-15",
        category: "Technology",
        price: 699,
        currency: "USD",
        rating: 4.7,
        description: "A powerful smartphone featuring an advanced camera system, vibrant display and reliable everyday performance.",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=900",
        features: ["Advanced camera system", "Dynamic Island display", "USB-C connectivity"]
    },
    {
        name: "Sony Wireless Headphones",
        slug: "sony-wireless-headphones",
        category: "Technology",
        price: 249,
        currency: "USD",
        rating: 4.8,
        description: "Comfortable wireless headphones designed for immersive listening, everyday travel and entertainment.",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
        features: ["Wireless connectivity", "Comfortable ear cushions", "Premium sound"]
    },
    {
        name: "Classic Everyday Sneakers",
        slug: "classic-everyday-sneakers",
        category: "Fashion",
        price: 85,
        currency: "USD",
        rating: 4.5,
        description: "Versatile everyday sneakers designed to complement casual outfits and provide comfortable daily wear.",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",
        features: ["Everyday styling", "Comfortable construction", "Versatile design"]
    },
    {
        name: "Minimalist Wristwatch",
        slug: "minimalist-wristwatch",
        category: "Fashion",
        price: 120,
        currency: "USD",
        rating: 4.4,
        description: "A minimalist wristwatch with a timeless appearance suitable for everyday use and special occasions.",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
        features: ["Minimalist design", "Classic watch face", "Everyday styling"]
    },
    {
        name: "Modern Table Lamp",
        slug: "modern-table-lamp",
        category: "Home & Living",
        price: 65,
        currency: "USD",
        rating: 4.6,
        description: "A contemporary table lamp designed to bring practical lighting and a stylish touch to your space.",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900",
        features: ["Modern appearance", "Indoor lighting", "Compact design"]
    },
    {
        name: "Comfort Lounge Chair",
        slug: "comfort-lounge-chair",
        category: "Home & Living",
        price: 320,
        currency: "USD",
        rating: 4.7,
        description: "A comfortable lounge chair that combines a clean design with a welcoming place to relax.",
        image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900",
        features: ["Comfort-focused design", "Contemporary styling", "Living room furniture"]
    },
    {
        name: "Daily Skincare Collection",
        slug: "daily-skincare-collection",
        category: "Beauty",
        price: 45,
        currency: "USD",
        rating: 4.5,
        description: "A demonstration skincare collection for shoppers exploring everyday personal care products.",
        image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900",
        features: ["Daily skincare routine", "Personal care collection", "Simple product selection"]
    },
    {
        name: "Beauty Essentials Set",
        slug: "beauty-essentials-set",
        category: "Beauty",
        price: 59,
        currency: "USD",
        rating: 4.6,
        description: "A demonstration beauty essentials set for discovering personal care and beauty products.",
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900",
        features: ["Beauty essentials", "Personal care", "Everyday collection"]
    }
];

function seedDatabase(db) {
    const insertCategory = db.prepare(`
        INSERT INTO categories (name, slug)
        VALUES (?, ?)
        ON CONFLICT(name) DO NOTHING
    `);

    const getCategory = db.prepare(`
        SELECT id FROM categories WHERE name = ?
    `);

    const insertProduct = db.prepare(`
        INSERT INTO products (
            category_id,
            name,
            slug,
            description,
            image_url,
            demo_price,
            demo_currency,
            rating,
            features_json,
            is_demo
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(slug) DO UPDATE SET
            category_id = excluded.category_id,
            name = excluded.name,
            description = excluded.description,
            image_url = excluded.image_url,
            demo_price = excluded.demo_price,
            demo_currency = excluded.demo_currency,
            rating = excluded.rating,
            features_json = excluded.features_json,
            is_demo = 1,
            updated_at = CURRENT_TIMESTAMP
    `);

    db.exec("BEGIN IMMEDIATE");

    try {
        for (const product of products) {
            const categorySlug = product.category
                .toLowerCase()
                .replace(/&/g, "and")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");

            insertCategory.run(product.category, categorySlug);

            const category = getCategory.get(product.category);

            if (!category) {
                throw new Error(`Could not create category: ${product.category}`);
            }

            insertProduct.run(
                category.id,
                product.name,
                product.slug,
                product.description,
                product.image,
                product.price,
                product.currency,
                product.rating,
                JSON.stringify(product.features)
            );
        }

        db.exec("COMMIT");
    } catch (error) {
        try {
            db.exec("ROLLBACK");
        } catch {
            // Preserve the original error.
        }

        throw error;
    }

    const productCount = db.prepare(
        "SELECT COUNT(*) AS total FROM products"
    ).get();

    const categoryCount = db.prepare(
        "SELECT COUNT(*) AS total FROM categories"
    ).get();

    console.log("AffiliateHub demonstration catalogue initialized.");
    console.log(`Products in database: ${productCount.total}`);
    console.log(`Categories in database: ${categoryCount.total}`);
}

if (require.main === module) {
    const db = require("../src/config/database");

    try {
        seedDatabase(db);
        console.log("Standalone database seeding completed.");
    } catch (error) {
        console.error("Database seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        db.close();
    }
}

module.exports = { seedDatabase };