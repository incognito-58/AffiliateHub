const test = require("node:test");
const assert = require("node:assert/strict");

const {
    getCategories,
    getProducts,
    getProductBySlug
} = require("../src/services/productService");

test("product catalogue returns products", () => {
    const products = getProducts();

    assert.ok(Array.isArray(products));
    assert.ok(products.length > 0);
});

test("products contain essential information", () => {
    const products = getProducts();

    for (const product of products) {
        assert.ok(product.name, "Product must have a name");
        assert.ok(product.slug, "Product must have a slug");
        assert.ok(product.category, "Product must have a category");
        assert.ok(product.price !== undefined, "Product must have a price");
    }
});

test("categories are available", () => {
    const categories = getCategories();

    assert.ok(Array.isArray(categories));
    assert.ok(categories.length > 0);
});

test("Technology category filtering works", () => {
    const products = getProducts({ category: "Technology" });

    assert.ok(products.length > 0);

    for (const product of products) {
        assert.equal(product.category, "Technology");
    }
});

test("product search finds the wristwatch", () => {
    const products = getProducts({ search: "watch" });

    assert.ok(
        products.some(product =>
            product.name.toLowerCase().includes("watch")
        ),
        "Expected search to find a watch product"
    );
});

test("Apple iPhone 15 can be found by slug", () => {
    const product = getProductBySlug("apple-iphone-15");

    assert.ok(product);
    assert.equal(product.name, "Apple iPhone 15");
});

test("unknown product slug returns no product", () => {
    const product = getProductBySlug("this-product-does-not-exist");

    assert.ok(
        product === undefined || product === null,
        "Unknown product should not return a product"
    );
});