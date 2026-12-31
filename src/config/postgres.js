const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
    throw new Error(
        "DATABASE_URL is missing. Configure it in your local .env file."
    );
}

function getSecureConnectionString() {
    const connectionUrl = new URL(process.env.DATABASE_URL);

    // Use strict certificate and hostname verification.
    connectionUrl.searchParams.set("sslmode", "verify-full");

    return connectionUrl.toString();
}

const pool = new Pool({
    connectionString: getSecureConnectionString(),
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    ssl: {
        rejectUnauthorized: true
    }
});

pool.on("error", error => {
    console.error("Unexpected PostgreSQL pool error:", error.message);
});

async function query(text, params = []) {
    return pool.query(text, params);
}

async function closePool() {
    await pool.end();
}

module.exports = {
    pool,
    query,
    closePool
};