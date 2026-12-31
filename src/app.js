const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Configure EJS as our template engine.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Serve CSS, JavaScript and images.
app.use(express.static(path.join(__dirname, "../public")));

// Parse incoming form and JSON data.
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Homepage route.
app.get("/", (req, res) => {
    res.render("index", {
        pageTitle: "AffiliateHub | Discover Smarter",
        currentYear: new Date().getFullYear()
    });
});

// Health-check route.
app.get("/health", (req, res) => {
    res.json({
        status: "success",
        message: "AffiliateHub server is running."
    });
});

// Handle unknown pages.
app.use((req, res) => {
    res.status(404).send("404 - Page not found");
});

// Start the server.
app.listen(PORT, () => {
    console.log("--------------------------------------");
    console.log("       AFFILIATEHUB SERVER");
    console.log("--------------------------------------");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log("--------------------------------------");
});