const test = require("node:test");
const assert = require("node:assert/strict");

const { createTestDatabase } = require("./helpers/testDatabase");
const {
    createProductService
} = require("../src/services/productService");

let pool;
let productService;

test.before(async () => {
    const database = await createTestDatabase();

    pool = database.pool;
    productService = createProductService(pool);
});

test.after(async () => {
    if (pool) {
        await pool.end();
    }
});

test("product catalogue returns products", async () => {
    const products = await productService.getProducts();

    assert.ok(Array.isArray(products));
    assert.ok(products.length > 0);
});

test("products contain essential information", async () => {
    const products = await productService.getProducts();

    for (const product of products) {
        assert.ok(product.name, "Product must have a name");
        assert.ok(product.slug, "Product must have a slug");
        assert.ok(product.category, "Product must have a category");
        assert.ok(
            product.price !== undefined,
            "Product must have a price"
        );
    }
});

test("categories are available", async () => {
    const categories = await productService.getCategories();

    assert.ok(Array.isArray(categories));
    assert.ok(categories.length > 0);
});

test("Technology category filtering works", async () => {
    const products = await productService.getProducts({
        category: "Technology"
    });

    assert.ok(products.length > 0);

    for (const product of products) {
        assert.equal(product.category, "Technology");
    }
});

test("product search finds the wristwatch", async () => {
    const products = await productService.getProducts({
        search: "watch"
    });

    assert.ok(
        products.some(product =>
            product.name.toLowerCase().includes("watch")
        ),
        "Expected search to find a watch product"
    );
});

test("Apple iPhone 15 can be found by slug", async () => {
    const product = await productService.getProductBySlug(
        "apple-iphone-15"
    );

    assert.ok(product);
    assert.equal(product.name, "Apple iPhone 15");
});

test("unknown product slug returns no product", async () => {
    const product = await productService.getProductBySlug(
        "this-product-does-not-exist"
    );

    assert.equal(product, null);
});