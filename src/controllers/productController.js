const productService = require("../services/productService");

async function showProducts(req, res) {
    const search = typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const category = typeof req.query.category === "string"
        ? req.query.category.trim()
        : "";

    const [products, categories] = await Promise.all([
        productService.getProducts({
            search,
            category
        }),
        productService.getCategories()
    ]);

    res.render("products/index", {
        pageTitle: "Explore Products | AffiliateHub",
        products,
        categories,
        search,
        selectedCategory: category,
        currentYear: new Date().getFullYear()
    });
}

async function showProductDetails(req, res) {
    const product = await productService.getProductBySlug(
        req.params.slug
    );

    if (!product) {
        return res.status(404).render("404", {
            pageTitle: "Product Not Found | AffiliateHub"
        });
    }

    const relatedProducts = (
        await productService.getProducts({
            category: product.category
        })
    )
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