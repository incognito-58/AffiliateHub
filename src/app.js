const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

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
app.listen(PORT, () => {
    console.log("--------------------------------------");
    console.log("       AFFILIATEHUB SERVER");
    console.log("--------------------------------------");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Products: http://localhost:${PORT}/products`);
    console.log(`Health: http://localhost:${PORT}/health`);
    console.log("--------------------------------------");
});