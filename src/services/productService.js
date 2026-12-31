function createProductService(databasePool) {
    function mapProduct(row) {
        if (!row) {
            return null;
        }

        let features = row.features_json || [];

        if (typeof features === "string") {
            try {
                features = JSON.parse(features);
            } catch {
                features = [];
            }
        }

        if (!Array.isArray(features)) {
            features = [];
        }

        return {
            id: Number(row.id),
            name: row.name,
            slug: row.slug,
            category: row.category,
            price: Number(row.demo_price),
            currency: row.demo_currency,
            rating: row.rating === null ? null : Number(row.rating),
            description: row.description,
            image: row.image_url,
            features
        };
    }

    async function getCategories() {
        const result = await databasePool.query(`
            SELECT name
            FROM categories
            ORDER BY name ASC
        `);

        return result.rows.map(row => row.name);
    }

    async function getProducts(filters = {}) {
        const conditions = ["p.is_active = TRUE"];
        const parameters = [];

        if (filters.search && filters.search.trim()) {
            const search = `%${filters.search.trim()}%`;

            parameters.push(search);

            const position = parameters.length;

            conditions.push(`
                (
                    p.name ILIKE $${position}
                    OR c.name ILIKE $${position}
                    OR p.description ILIKE $${position}
                )
            `);
        }

        if (filters.category && filters.category.trim()) {
            parameters.push(filters.category.trim());

            conditions.push(
                `LOWER(c.name) = LOWER($${parameters.length})`
            );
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
            INNER JOIN categories c
                ON c.id = p.category_id
            WHERE ${conditions.join(" AND ")}
            ORDER BY p.id ASC
        `;

        const result = await databasePool.query(sql, parameters);

        return result.rows.map(mapProduct);
    }

    async function getProductBySlug(slug) {
        const result = await databasePool.query(`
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
            INNER JOIN categories c
                ON c.id = p.category_id
            WHERE p.slug = $1
              AND p.is_active = TRUE
            LIMIT 1
        `, [slug]);

        return mapProduct(result.rows[0]);
    }

    return {
        getCategories,
        getProducts,
        getProductBySlug
    };
}

// Load the real Neon connection only when an actual query is made.
const lazyPool = {
    query(...args) {
        return require("../config/postgres").pool.query(...args);
    }
};

module.exports = {
    ...createProductService(lazyPool),
    createProductService
};