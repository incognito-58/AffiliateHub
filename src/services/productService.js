const products = [
    {
        id: 1,
        name: "Apple iPhone 15",
        slug: "apple-iphone-15",
        category: "Technology",
        price: 699,
        currency: "USD",
        rating: 4.7,
        description: "A powerful smartphone featuring an advanced camera system, vibrant display and reliable everyday performance.",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=900",
        features: ["Advanced camera system", "Dynamic Island display", "USB-C connectivity"]
    },
    {
        id: 2,
        name: "Sony Wireless Headphones",
        slug: "sony-wireless-headphones",
        category: "Technology",
        price: 249,
        currency: "USD",
        rating: 4.8,
        description: "Comfortable wireless headphones designed for immersive listening, everyday travel and entertainment.",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
        features: ["Wireless connectivity", "Comfortable ear cushions", "Premium sound"]
    },
    {
        id: 3,
        name: "Classic Everyday Sneakers",
        slug: "classic-everyday-sneakers",
        category: "Fashion",
        price: 85,
        currency: "USD",
        rating: 4.5,
        description: "Versatile everyday sneakers designed to complement casual outfits and provide comfortable daily wear.",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",
        features: ["Everyday styling", "Comfortable construction", "Versatile design"]
    },
    {
        id: 4,
        name: "Minimalist Wristwatch",
        slug: "minimalist-wristwatch",
        category: "Fashion",
        price: 120,
        currency: "USD",
        rating: 4.4,
        description: "A minimalist wristwatch with a timeless appearance suitable for everyday use and special occasions.",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
        features: ["Minimalist design", "Classic watch face", "Everyday styling"]
    },
    {
        id: 5,
        name: "Modern Table Lamp",
        slug: "modern-table-lamp",
        category: "Home & Living",
        price: 65,
        currency: "USD",
        rating: 4.6,
        description: "A contemporary table lamp designed to bring practical lighting and a stylish touch to your space.",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900",
        features: ["Modern appearance", "Indoor lighting", "Compact design"]
    },
    {
        id: 6,
        name: "Comfort Lounge Chair",
        slug: "comfort-lounge-chair",
        category: "Home & Living",
        price: 320,
        currency: "USD",
        rating: 4.7,
        description: "A comfortable lounge chair that combines a clean design with a welcoming place to relax.",
        image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900",
        features: ["Comfort-focused design", "Contemporary styling", "Living room furniture"]
    },
    {
        id: 7,
        name: "Daily Skincare Collection",
        slug: "daily-skincare-collection",
        category: "Beauty",
        price: 45,
        currency: "USD",
        rating: 4.5,
        description: "A demonstration skincare collection for shoppers exploring everyday personal care products.",
        image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900",
        features: ["Daily skincare routine", "Personal care collection", "Simple product selection"]
    },
    {
        id: 8,
        name: "Beauty Essentials Set",
        slug: "beauty-essentials-set",
        category: "Beauty",
        price: 59,
        currency: "USD",
        rating: 4.6,
        description: "A demonstration beauty essentials set for discovering personal care and beauty products.",
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900",
        features: ["Beauty essentials", "Personal care", "Everyday collection"]
    }
];

function getCategories() {
    return [...new Set(products.map(product => product.category))].sort();
}

function getProducts(filters = {}) {
    let results = [...products];

    if (filters.search) {
        const search = filters.search.trim().toLowerCase();

        results = results.filter(product =>
            product.name.toLowerCase().includes(search) ||
            product.category.toLowerCase().includes(search) ||
            product.description.toLowerCase().includes(search)
        );
    }

    if (filters.category) {
        results = results.filter(product =>
            product.category.toLowerCase() === filters.category.toLowerCase()
        );
    }

    return results;
}

function getProductBySlug(slug) {
    return products.find(product => product.slug === slug) || null;
}

module.exports = {
    getProducts,
    getCategories,
    getProductBySlug
};