const productService = require("../services/productService");

function showProducts(req, res) {
    const search = typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const category = typeof req.query.category === "string"
        ? req.query.category.trim()
        : "";

    const products = productService.getProducts({
        search,
        category
    });

    res.render("products/index", {
        pageTitle: "Explore Products | AffiliateHub",
        products,
        categories: productService.getCategories(),
        search,
        selectedCategory: category,
        currentYear: new Date().getFullYear()
    });
}

function showProductDetails(req, res) {
    const product = productService.getProductBySlug(req.params.slug);

    if (!product) {
        return res.status(404).render("404", {
            pageTitle: "Product Not Found | AffiliateHub"
        });
    }

    const relatedProducts = productService
        .getProducts({ category: product.category })
        .filter(item => item.slug !== product.slug)
        .slice(0, 3);

    res.render("products/detail", {
        pageTitle: `${product.name} | AffiliateHub`,
        product,
        relatedProducts,
        currentYear: new Date().getFullYear()
    });
}

module.exports = {
    showProducts,
    showProductDetails
};