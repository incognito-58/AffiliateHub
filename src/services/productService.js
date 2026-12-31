const db = require("../config/database");

function mapProduct(row) {
    if (!row) {
        return null;
    }

    let features = [];

    try {
        features = JSON.parse(row.features_json || "[]");

        if (!Array.isArray(features)) {
            features = [];
        }
    } catch {
        features = [];
    }

    return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        category: row.category,
        price: row.demo_price,
        currency: row.demo_currency,
        rating: row.rating,
        description: row.description,
        image: row.image_url,
        features
    };
}

function getCategories() {
    const rows = db.prepare(`
        SELECT name
        FROM categories
        ORDER BY name ASC
    `).all();

    return rows.map(row => row.name);
}

function getProducts(filters = {}) {
    const conditions = ["p.is_active = 1"];
    const parameters = [];

    if (filters.search && filters.search.trim()) {
        const search = `%${filters.search.trim()}%`;

        conditions.push(`
            (
                p.name LIKE ?
                OR c.name LIKE ?
                OR p.description LIKE ?
            )
        `);

        parameters.push(search, search, search);
    }

    if (filters.category && filters.category.trim()) {
        conditions.push("LOWER(c.name) = LOWER(?)");
        parameters.push(filters.category.trim());
    }

    const sql = `
        SELECT
            p.id,
            p.name,
            p.slug,
            c.name AS category,
            p.demo_price,
            p.demo_currency,
            p.rating,
            p.description,
            p.image_url,
            p.features_json
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id
        WHERE ${conditions.join(" AND ")}
        ORDER BY p.id ASC
    `;

    const rows = db.prepare(sql).all(...parameters);

    return rows.map(mapProduct);
}

function getProductBySlug(slug) {
    const row = db.prepare(`
        SELECT
            p.id,
            p.name,
            p.slug,
            c.name AS category,
            p.demo_price,
            p.demo_currency,
            p.rating,
            p.description,
            p.image_url,
            p.features_json
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id
        WHERE p.slug = ?
          AND p.is_active = 1
        LIMIT 1
    `).get(slug);

    return mapProduct(row);
}

module.exports = {
    getProducts,
    getCategories,
    getProductBySlug
};