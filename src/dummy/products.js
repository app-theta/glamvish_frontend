/* Sample products in the exact shape of the API's ProductResource (+ ProductBarcodeResource),
   taken from the static HTML cards. Fields under "design-only" are not in the API yet:
   is_new (NEW badge), colours (card swatches), capacity (shop filter), home_tabs (home tabs),
   tags / attributes (details page). */

export const products = [
  {
    "id": 1,
    "product_type": "Variation",
    "name": "Hair Coloring",
    "slug": "hair-coloring",
    "sku": "6549845301",
    "short_description": "A semi-permanent hair color in a deep conditioning.",
    "long_description": "<p>A semi-permanent hair color in a deep conditioning. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3056568558-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 97,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 2,
      "name": "Haircare"
    },
    "subcategory": null,
    "brand": {
      "id": 3,
      "name": "Loreal",
      "slug": "loreal",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3056568558-260x230.jpg",
      "/assets/images/brand/luchiana_brand_2.jpg",
      "/assets/images/banner/luchiana_banner_2.jpg"
    ],
    "barcode": {
      "id": 101,
      "barcode": "GV101",
      "combination": "Black",
      "selling_amount": 33.33,
      "discount_type": "Percentage",
      "discount_value": 10,
      "discount_amount": 3.33,
      "discount_selling_amount": 30
    },
    "barcodes": [
      {
        "id": 101,
        "barcode": "GV101",
        "combination": "Black",
        "selling_amount": 33.33,
        "discount_type": "Percentage",
        "discount_value": 10,
        "discount_amount": 3.33,
        "discount_selling_amount": 30
      },
      {
        "id": 102,
        "barcode": "GV102",
        "combination": "Brown",
        "selling_amount": 50,
        "discount_type": "Percentage",
        "discount_value": 10,
        "discount_amount": 5,
        "discount_selling_amount": 45
      }
    ],
    "is_new": true,
    "colours": [
      "#111",
      "#8a5a36",
      "#d71f1f"
    ],
    "capacity": "30 mL",
    "home_tabs": [
      "newest",
      "popular"
    ],
    "tags": [
      "Haircare"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Loreal"
      ]
    ]
  },
  {
    "id": 2,
    "product_type": "Single",
    "name": "Midnight Musk",
    "slug": "midnight-musk",
    "sku": "6549845302",
    "short_description": "Earthy & Woody.",
    "long_description": "<p>Earthy & Woody. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3032395463-260x230.jpg",
    "is_featured": "Yes",
    "campaign": null,
    "total_views": 94,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 6,
      "name": "Fragrances"
    },
    "subcategory": null,
    "brand": {
      "id": 1,
      "name": "Aerin",
      "slug": "aerin",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3032395463-260x230.jpg",
      "/assets/images/brand/luchiana_brand_4.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 201,
      "barcode": "GV201",
      "combination": "50 mL",
      "selling_amount": 150.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 150.0
    },
    "barcodes": [
      {
        "id": 201,
        "barcode": "GV201",
        "combination": "50 mL",
        "selling_amount": 150.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 150.0
      }
    ],
    "is_new": true,
    "colours": [],
    "capacity": "50 mL",
    "home_tabs": [
      "newest",
      "brand"
    ],
    "tags": [
      "Fragrances"
    ],
    "attributes": [
      [
        "Capacity",
        "50 mL"
      ],
      [
        "Brand",
        "Aerin"
      ]
    ]
  },
  {
    "id": 3,
    "product_type": "Single",
    "name": "Brightening Corrector",
    "slug": "brightening-corrector",
    "sku": "6549845303",
    "short_description": "A full-coverage color corrector.",
    "long_description": "<p>A full-coverage color corrector. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3022718468-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 91,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 4,
      "name": "Mac",
      "slug": "mac",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3022718468-260x230.jpg",
      "/assets/images/brand/luchiana_brand_3.jpg",
      "/assets/images/banner/luchiana_banner_2.jpg"
    ],
    "barcode": {
      "id": 301,
      "barcode": "GV301",
      "combination": "30 mL",
      "selling_amount": 80.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 80.0
    },
    "barcodes": [
      {
        "id": 301,
        "barcode": "GV301",
        "combination": "30 mL",
        "selling_amount": 80.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 80.0
      }
    ],
    "is_new": true,
    "colours": [],
    "capacity": "30 mL",
    "home_tabs": [
      "newest",
      "category"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Mac"
      ]
    ]
  },
  {
    "id": 4,
    "product_type": "Single",
    "name": "Bodifying Shampoo",
    "slug": "bodifying-shampoo",
    "sku": "6549845337",
    "short_description": "A gentle but thorough cleanser that leaves hair.",
    "long_description": "<p>A volumising shampoo for fine hair that gently cleanses while adding body and bounce. Enriched with hyaluronic acid and plant proteins, it strengthens each strand from root to tip without weighing it down.</p><p>Massage into wet hair, lather and rinse thoroughly. For best results, follow with the matching conditioner. Suitable for daily use and colour-treated hair.</p>",
    "thumbnail": "/assets/images/product/luchiana-3015865450-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 88,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": true,
    "reel_video_url": "https://www.youtube.com/watch?v=Of7kEdFGLEk",
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 2,
      "name": "Haircare"
    },
    "subcategory": null,
    "brand": {
      "id": 5,
      "name": "Schwarzkopf",
      "slug": "schwarzkopf",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3015865450-260x230.jpg",
      "/assets/images/brand/luchiana_brand_2.jpg",
      "/assets/images/banner/luchiana_banner_2.jpg"
    ],
    "barcode": {
      "id": 401,
      "barcode": "GV401",
      "combination": "40 mL",
      "selling_amount": 45.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 45.0
    },
    "barcodes": [
      {
        "id": 401,
        "barcode": "GV401",
        "combination": "40 mL",
        "selling_amount": 45.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 45.0
      }
    ],
    "is_new": true,
    "colours": [],
    "capacity": "40 mL",
    "home_tabs": [
      "newest",
      "popular"
    ],
    "tags": [
      "Hair",
      "Shampoo"
    ],
    "attributes": [
      [
        "Capacity",
        "50 mL"
      ],
      [
        "Brand",
        "Schwarzkopf"
      ],
      [
        "Hair type",
        "Fine, thin"
      ]
    ]
  },
  {
    "id": 5,
    "product_type": "Single",
    "name": "Oil-Infused Lip Tint",
    "slug": "oil-infused-lip-tint",
    "sku": "6549845305",
    "short_description": "A hydrating lip oil with a hint of the universally-flattering.",
    "long_description": "<p>A hydrating lip oil with a hint of the universally-flattering. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3002880645-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 85,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 4,
      "name": "Mac",
      "slug": "mac",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3002880645-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 501,
      "barcode": "GV501",
      "combination": "30 mL",
      "selling_amount": 55.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 55.0
    },
    "barcodes": [
      {
        "id": 501,
        "barcode": "GV501",
        "combination": "30 mL",
        "selling_amount": 55.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 55.0
      }
    ],
    "is_new": true,
    "colours": [],
    "capacity": "30 mL",
    "home_tabs": [
      "newest",
      "category"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Mac"
      ]
    ]
  },
  {
    "id": 6,
    "product_type": "Single",
    "name": "Oil-Free Foundation",
    "slug": "oil-free-foundation",
    "sku": "6549845306",
    "short_description": "Oil-free foundation that delivers buildable.",
    "long_description": "<p>Oil-free foundation that delivers buildable. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3050518087-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 82,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 2,
      "name": "Fable&Mane",
      "slug": "fableandmane",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3050518087-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 601,
      "barcode": "GV601",
      "combination": "30 mL",
      "selling_amount": 80.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 80.0
    },
    "barcodes": [
      {
        "id": 601,
        "barcode": "GV601",
        "combination": "30 mL",
        "selling_amount": 80.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 80.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "30 mL",
    "home_tabs": [
      "newest",
      "brand"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Fable&Mane"
      ]
    ]
  },
  {
    "id": 7,
    "product_type": "Single",
    "name": "Long Lash Serum",
    "slug": "long-lash-serum",
    "sku": "6549845307",
    "short_description": "A nourishing serum for longer-looking lashes.",
    "long_description": "<p>A nourishing serum for longer-looking lashes. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3037998670-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 79,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 3,
      "name": "Loreal",
      "slug": "loreal",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3037998670-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 701,
      "barcode": "GV701",
      "combination": "30 mL",
      "selling_amount": 25.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 25.0
    },
    "barcodes": [
      {
        "id": 701,
        "barcode": "GV701",
        "combination": "30 mL",
        "selling_amount": 25.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 25.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "30 mL",
    "home_tabs": [
      "newest",
      "popular"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Loreal"
      ]
    ]
  },
  {
    "id": 8,
    "product_type": "Single",
    "name": "Purity Made Cleanser",
    "slug": "purity-made-cleanser",
    "sku": "6549845308",
    "short_description": "Top-selling facial cleanser.",
    "long_description": "<p>Top-selling facial cleanser. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3025788510-260x230.jpg",
    "is_featured": "Yes",
    "campaign": null,
    "total_views": 76,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 1,
      "name": "Skincare"
    },
    "subcategory": null,
    "brand": {
      "id": 1,
      "name": "Aerin",
      "slug": "aerin",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3025788510-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 801,
      "barcode": "GV801",
      "combination": "50 mL",
      "selling_amount": 60.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 60.0
    },
    "barcodes": [
      {
        "id": 801,
        "barcode": "GV801",
        "combination": "50 mL",
        "selling_amount": 60.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 60.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "50 mL",
    "home_tabs": [
      "newest",
      "category"
    ],
    "tags": [
      "Skincare"
    ],
    "attributes": [
      [
        "Capacity",
        "50 mL"
      ],
      [
        "Brand",
        "Aerin"
      ]
    ]
  },
  {
    "id": 9,
    "product_type": "Single",
    "name": "Priming Filter Face",
    "slug": "priming-filter-face",
    "sku": "6549845309",
    "short_description": "A primer that uses backlight technology.",
    "long_description": "<p>A primer that uses backlight technology. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3016001322-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 73,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 4,
      "name": "Mac",
      "slug": "mac",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3016001322-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 901,
      "barcode": "GV901",
      "combination": "40 mL",
      "selling_amount": 50.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 50.0
    },
    "barcodes": [
      {
        "id": 901,
        "barcode": "GV901",
        "combination": "40 mL",
        "selling_amount": 50.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 50.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "40 mL",
    "home_tabs": [
      "newest",
      "brand"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "40 mL"
      ],
      [
        "Brand",
        "Mac"
      ]
    ]
  },
  {
    "id": 10,
    "product_type": "Single",
    "name": "Instant Retouch Primer",
    "slug": "instant-retouch-primer",
    "sku": "6549845310",
    "short_description": "Longer wear with an instant retouch effect.",
    "long_description": "<p>Longer wear with an instant retouch effect. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3006105529-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 70,
    "total_stock_qty": 0,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 1,
      "name": "Skincare"
    },
    "subcategory": null,
    "brand": {
      "id": 2,
      "name": "Fable&Mane",
      "slug": "fableandmane",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3006105529-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 1001,
      "barcode": "GV1001",
      "combination": "30 mL",
      "selling_amount": 45.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 45.0
    },
    "barcodes": [
      {
        "id": 1001,
        "barcode": "GV1001",
        "combination": "30 mL",
        "selling_amount": 45.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 45.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "30 mL",
    "home_tabs": [
      "newest",
      "popular"
    ],
    "tags": [
      "Skincare"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Fable&Mane"
      ]
    ]
  },
  {
    "id": 11,
    "product_type": "Single",
    "name": "Flowerbomb",
    "slug": "flowerbomb",
    "sku": "6549845311",
    "short_description": "Vert de Bergamot, Coco de Mer Accord.",
    "long_description": "<p>Vert de Bergamot, Coco de Mer Accord. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3000062647-260x230.jpg",
    "is_featured": "No",
    "campaign": null,
    "total_views": 67,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 6,
      "name": "Fragrances"
    },
    "subcategory": null,
    "brand": {
      "id": 1,
      "name": "Aerin",
      "slug": "aerin",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3000062647-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 1101,
      "barcode": "GV1101",
      "combination": "50 mL",
      "selling_amount": 200.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 200.0
    },
    "barcodes": [
      {
        "id": 1101,
        "barcode": "GV1101",
        "combination": "50 mL",
        "selling_amount": 200.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 200.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "50 mL",
    "home_tabs": [
      "newest",
      "popular",
      "brand"
    ],
    "tags": [
      "Fragrances"
    ],
    "attributes": [
      [
        "Capacity",
        "50 mL"
      ],
      [
        "Brand",
        "Aerin"
      ]
    ]
  },
  {
    "id": 12,
    "product_type": "Single",
    "name": "Voce Viva Eau de Parfum",
    "slug": "voce-viva-eau-de-parfum",
    "sku": "6549845312",
    "short_description": "Italian Bergamot, Orange Blossom Absolute.",
    "long_description": "<p>Italian Bergamot, Orange Blossom Absolute. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3042606786-260x230.jpg",
    "is_featured": "Yes",
    "campaign": null,
    "total_views": 64,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 6,
      "name": "Fragrances"
    },
    "subcategory": null,
    "brand": {
      "id": 3,
      "name": "Loreal",
      "slug": "loreal",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3042606786-260x230.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 1201,
      "barcode": "GV1201",
      "combination": "50 mL",
      "selling_amount": 150.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 150.0
    },
    "barcodes": [
      {
        "id": 1201,
        "barcode": "GV1201",
        "combination": "50 mL",
        "selling_amount": 150.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 150.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "50 mL",
    "home_tabs": [
      "newest",
      "category"
    ],
    "tags": [
      "Fragrances"
    ],
    "attributes": [
      [
        "Capacity",
        "50 mL"
      ],
      [
        "Brand",
        "Loreal"
      ]
    ]
  },
  {
    "id": 13,
    "product_type": "Variation",
    "name": "Eyeliner Pack",
    "slug": "eyeliner-pack",
    "sku": "6549845313",
    "short_description": "A hyper-saturated, water-resistant, liquid eyeliner.",
    "long_description": "<p>A hyper-saturated, water-resistant, liquid eyeliner. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3019755709-460x460.jpg",
    "is_featured": "Yes",
    "campaign": null,
    "total_views": 61,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 4,
      "name": "Mac",
      "slug": "mac",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3019755709-460x460.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 1301,
      "barcode": "GV1301",
      "combination": "Single",
      "selling_amount": 45,
      "discount_type": "Fixed",
      "discount_value": 5,
      "discount_amount": 5,
      "discount_selling_amount": 40
    },
    "barcodes": [
      {
        "id": 1301,
        "barcode": "GV1301",
        "combination": "Single",
        "selling_amount": 45,
        "discount_type": "Fixed",
        "discount_value": 5,
        "discount_amount": 5,
        "discount_selling_amount": 40
      },
      {
        "id": 1302,
        "barcode": "GV1302",
        "combination": "Pack of 3",
        "selling_amount": 80,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 80
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "30 mL",
    "home_tabs": [
      "discount"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Mac"
      ]
    ]
  },
  {
    "id": 14,
    "product_type": "Single",
    "name": "Face & Body Foundation",
    "slug": "face-and-body-foundation",
    "sku": "6549845314",
    "short_description": "A foundation for the face and body.",
    "long_description": "<p>A foundation for the face and body. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3019438449-460x460.jpg",
    "is_featured": "Yes",
    "campaign": null,
    "total_views": 58,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 3,
      "name": "Loreal",
      "slug": "loreal",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3019438449-460x460.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 1401,
      "barcode": "GV1401",
      "combination": "40 mL",
      "selling_amount": 45,
      "discount_type": "Fixed",
      "discount_value": 5,
      "discount_amount": 5,
      "discount_selling_amount": 40
    },
    "barcodes": [
      {
        "id": 1401,
        "barcode": "GV1401",
        "combination": "40 mL",
        "selling_amount": 45,
        "discount_type": "Fixed",
        "discount_value": 5,
        "discount_amount": 5,
        "discount_selling_amount": 40
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "40 mL",
    "home_tabs": [
      "discount"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "40 mL"
      ],
      [
        "Brand",
        "Loreal"
      ]
    ]
  },
  {
    "id": 15,
    "product_type": "Single",
    "name": "Lactic Acid Treatment",
    "slug": "lactic-acid-treatment",
    "sku": "6549845315",
    "short_description": "An all-in-one AHA treatment.",
    "long_description": "<p>An all-in-one AHA treatment. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3015857259-460x460.jpg",
    "is_featured": "Yes",
    "campaign": null,
    "total_views": 55,
    "total_stock_qty": 50,
    "average_rating": 0,
    "total_reviews": 0,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 1,
      "name": "Skincare"
    },
    "subcategory": null,
    "brand": {
      "id": 2,
      "name": "Fable&Mane",
      "slug": "fableandmane",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3015857259-460x460.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 1501,
      "barcode": "GV1501",
      "combination": "30 mL",
      "selling_amount": 37.0,
      "discount_type": null,
      "discount_value": 0,
      "discount_amount": 0,
      "discount_selling_amount": 37.0
    },
    "barcodes": [
      {
        "id": 1501,
        "barcode": "GV1501",
        "combination": "30 mL",
        "selling_amount": 37.0,
        "discount_type": null,
        "discount_value": 0,
        "discount_amount": 0,
        "discount_selling_amount": 37.0
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "30 mL",
    "home_tabs": [
      "discount",
      "popular"
    ],
    "tags": [
      "Skincare"
    ],
    "attributes": [
      [
        "Capacity",
        "30 mL"
      ],
      [
        "Brand",
        "Fable&Mane"
      ]
    ]
  },
  {
    "id": 16,
    "product_type": "Single",
    "name": "Airbrush Matte",
    "slug": "airbrush-matte",
    "sku": "6549845316",
    "short_description": "Skin-perfecting bronzed filter for the face.",
    "long_description": "<p>Skin-perfecting bronzed filter for the face. Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.</p><p>Free shipping on orders over $150 and a 30-day money back warranty on every order.</p>",
    "thumbnail": "/assets/images/product/luchiana-3022279061-460x460.jpg",
    "is_featured": "Yes",
    "campaign": null,
    "total_views": 52,
    "total_stock_qty": 50,
    "average_rating": 4,
    "total_reviews": 1,
    "has_reel_video": false,
    "reel_video_url": null,
    "reel_views_count": 0,
    "reel_likes_count": 0,
    "category": {
      "id": 4,
      "name": "Beauty"
    },
    "subcategory": null,
    "brand": {
      "id": 5,
      "name": "Schwarzkopf",
      "slug": "schwarzkopf",
      "image": null
    },
    "images": [
      "/assets/images/product/luchiana-3022279061-460x460.jpg",
      "/assets/images/brand/luchiana_brand_1.jpg",
      "/assets/images/banner/luchiana_banner_1.jpg"
    ],
    "barcode": {
      "id": 1601,
      "barcode": "GV1601",
      "combination": "40 mL",
      "selling_amount": 45,
      "discount_type": "Fixed",
      "discount_value": 5,
      "discount_amount": 5,
      "discount_selling_amount": 40
    },
    "barcodes": [
      {
        "id": 1601,
        "barcode": "GV1601",
        "combination": "40 mL",
        "selling_amount": 45,
        "discount_type": "Fixed",
        "discount_value": 5,
        "discount_amount": 5,
        "discount_selling_amount": 40
      }
    ],
    "is_new": false,
    "colours": [],
    "capacity": "40 mL",
    "home_tabs": [
      "discount"
    ],
    "tags": [
      "Beauty"
    ],
    "attributes": [
      [
        "Capacity",
        "40 mL"
      ],
      [
        "Brand",
        "Schwarzkopf"
      ]
    ]
  }
];

/** The review shown on Airbrush Matte (ProductReviewResource). */
export const reviews = {
  16: [
    {
      id: 1, product_id: 16, rating: 4, review: 'Beautiful finish and it lasts all day. A little goes a long way.',
      status: 'Approved', created_at: '20 Oct 2026 10:12:00 AM', updated_at: '20 Oct 2026 10:12:00 AM',
      likes_count: 2, dislikes_count: 0, replies_count: 0,
      customer: { id: 7, first_name: 'Nadia', last_name: 'Islam', username: 'nadia', avatar: null }, replies: [],
    },
  ],
};

export const byId = (id) => products.find((p) => p.id === Number(id)) || null;
export const bySlug = (slug) => products.find((p) => p.slug === slug || String(p.id) === String(slug)) || null;

/** Related products on the details page (the design shows these four). */
export const related = { default: [1, 7, 8, 15] };

/** The header's Brands menu shows these three cards. */
export const megaIds = [11, 2, 8];

/** basic/featured-products. */
export const featuredIds = [2, 8, 12, 13, 14, 15, 16];

/** Big Discounts = the running campaign (basic/campaigns). */
export const campaign = {
  id: 1,
  title: 'Big Discounts',
  slug: 'big-discounts',
  description: 'Glamvish is a beauty brand committed to providing high-quality, all-natural products at affordable prices.',
  banner: null,
  starts_at: '2026-11-01T00:00:00+06:00',
  // ends 15 days from the first look, like the design's countdown
  ends_at: null,
  productIds: [13, 14, 15, 16, 8, 2, 12],
};

/** Flash Sale = hot deals (basic/hot-deals): these products at 20% off, no countdown. */
export const hotDeal = { productIds: [3, 5, 6, 7, 9, 11, 4], percent: 20 };
