require("dotenv").config();

const express = require("express");
const fs = require("node:fs");
const path = require("node:path");

const { pool } = require("./config/postgres");
const productRoutes = require("./routes/productRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

const schemaPath = path.join(
    __dirname,
    "../database/postgres-schema.sql"
);

// Configure EJS.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Serve public assets.
app.use(express.static(path.join(__dirname, "../public")));

// Parse incoming data.
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Homepage.
app.get("/", (req, res) => {
    res.render("index", {
        pageTitle: "AffiliateHub | Discover Smarter",
        currentYear: new Date().getFullYear()
    });
});

// Product catalogue.
app.use("/products", productRoutes);

// Database health check.
app.get("/health", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                current_database() AS database,
                NOW() AS database_time
        `);

        res.json({
            status: "success",
            message: "AffiliateHub and PostgreSQL are running.",
            database: result.rows[0].database,
            databaseTime: result.rows[0].database_time
        });
    } catch (error) {
        console.error("Health check database error:", error.message);

        res.status(503).json({
            status: "error",
            message: "Database connection unavailable."
        });
    }
});

// 404 handler.
app.use((req, res) => {
    res.status(404).render("404", {
        pageTitle: "Page Not Found | AffiliateHub"
    });
});

// Central error handler.
app.use((error, req, res, next) => {
    console.error("Application request error:", error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).render("404", {
        pageTitle: "Something Went Wrong | AffiliateHub"
    });
});

// Initialize PostgreSQL before accepting requests.
async function startServer() {
    try {
        if (!fs.existsSync(schemaPath)) {
            throw new Error(`PostgreSQL schema not found: ${schemaPath}`);
        }

        const schema = fs.readFileSync(schemaPath, "utf8");

        await pool.query(schema);

        await pool.query("SELECT 1");

        console.log("PostgreSQL database initialized successfully.");

        app.listen(PORT, "0.0.0.0", () => {
            console.log("--------------------------------------");
            console.log("       AFFILIATEHUB SERVER");
            console.log("--------------------------------------");
            console.log(`Server running on port ${PORT}`);
            console.log("Database: PostgreSQL");
            console.log("Products: /products");
            console.log("Health: /health");
            console.log("--------------------------------------");
        });
    } catch (error) {
        console.error(
            "Application database initialization failed:",
            error.message
        );

        await pool.end().catch(() => {});
        process.exitCode = 1;
    }
}

startServer();