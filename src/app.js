require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize the database and demonstration catalogue.
const db = require("./config/database");
const { seedDatabase } = require("../scripts/seedDatabase");

try {
    seedDatabase(db);
} catch (error) {
    console.error("Application database initialization failed:", error);
    process.exit(1);
}

const productRoutes = require("./routes/productRoutes");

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

// Health check.
app.get("/health", (req, res) => {
    res.json({
        status: "success",
        message: "AffiliateHub server is running."
    });
});

// 404 handler.
app.use((req, res) => {
    res.status(404).render("404", {
        pageTitle: "Page Not Found | AffiliateHub"
    });
});

// Start server.
app.listen(PORT, "0.0.0.0", () => {
    console.log("--------------------------------------");
    console.log("       AFFILIATEHUB SERVER");
    console.log("--------------------------------------");
    console.log(`Server running on port ${PORT}`);
    console.log(`Products: /products`);
    console.log(`Health: /health`);
    console.log("--------------------------------------");
});