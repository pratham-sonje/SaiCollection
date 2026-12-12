import "dotenv/config";
import { connectDB } from "../config/db.js";
import Admin from "../models/Admin.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Settings from "../models/Settings.js";

const INITIAL_CATEGORIES = [
  {
    name: "Casual Shirts",
    slug: "casual-shirts",
    subtitle: "Linen & Everyday Weaves",
    image: "images/prod-linen-shirt.jpg",
    sortOrder: 1,
  },
  {
    name: "Formal Shirts",
    slug: "formal-shirts",
    subtitle: "Crisp Giza & Poplin",
    image: "images/prod-formal-shirt.jpg",
    sortOrder: 2,
  },
  {
    name: "T-Shirts",
    slug: "t-shirts",
    subtitle: "Knit Polos & Heavy Cotton",
    image: "images/prod-polo-knit.jpg",
    sortOrder: 3,
  },
  {
    name: "Jeans",
    slug: "jeans",
    subtitle: "Indigo & Slim Tapered",
    image: "images/prod-denim.jpg",
    sortOrder: 4,
  },
  {
    name: "Trousers",
    slug: "trousers",
    subtitle: "Pleated & Tailored Chinos",
    image: "images/prod-trouser.jpg",
    sortOrder: 5,
  },
  {
    name: "Blazers",
    slug: "blazers",
    subtitle: "Structured & Tailored",
    image: "images/prod-blazer.jpg",
    sortOrder: 6,
  },
  {
    name: "Jackets",
    slug: "jackets",
    subtitle: "Overcoats & Bombers",
    image: "images/prod-winter-jacket.jpg",
    sortOrder: 7,
  },
  {
    name: "Ethnic Wear",
    slug: "ethnic-wear",
    subtitle: "Bandhgalas & Nehru Sets",
    image: "images/prod-ethnic-kurta.jpg",
    sortOrder: 8,
  },
  {
    name: "Party Wear",
    slug: "party-wear",
    subtitle: "Velvet & Jacquard Evenings",
    image: "images/prod-party-suit.jpg",
    sortOrder: 9,
  },
  {
    name: "Complete Outfits",
    slug: "complete-outfits",
    subtitle: "Styled Head-to-Toe",
    image: "images/outfit-casual.jpg",
    sortOrder: 10,
  },
  {
    name: "New Arrivals",
    slug: "new-arrivals",
    subtitle: "Latest Season Drops",
    image: "images/hero-model.jpg",
    sortOrder: 11,
  },
];

async function seed() {
  await connectDB();

  // 1. Seed Initial Admin from environment variables (protected setup — no public signup)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@saicollection.in")
    .toLowerCase()
    .trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const adminName = process.env.ADMIN_NAME || "Sai Collection Owner";

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await Admin.hashPassword(adminPassword);
    await Admin.create({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "admin",
    });
    console.log(`Created initial admin: ${adminEmail}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  // 2. Seed Store Settings
  await Settings.findOneAndUpdate(
    { key: "store_settings" },
    {
      $setOnInsert: {
        brandName: "Sai Collection",
        tagline: "Tailored for Every Moment.",
        whatsappNumber: "918483057180",
        callNumber: "84830057180",
        email: "saicollection2014@gmail.com",
        address: "College Stop, Gilankar Nagar, Malegaon (Nashik), Maharashtra",
        instagramHandle: "saicollection2014",
      },
    },
    { upsert: true, new: true },
  );

  // 3. Seed Categories
  const catMap = {};
  for (const cat of INITIAL_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true },
    );
    catMap[cat.slug] = doc;
  }
  console.log(`Seeded ${Object.keys(catMap).length} categories.`);

  // 4. Seed Sample Products if empty
  const prodCount = await Product.countDocuments();
  if (prodCount === 0) {
    const sampleProducts = [
      {
        productCode: "PROD001",
        name: "Classic Ivory Cotton Formal Shirt",
        slug: "classic-ivory-cotton-formal-shirt",
        category: catMap["formal-shirts"]._id,
        categoryName: catMap["formal-shirts"].name,
        originalPrice: 3199,
        discountPrice: 2499,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [
          { name: "Ivory Cream", hex: "#EDE6D6" },
          { name: "Midnight Navy", hex: "#182235" },
        ],
        images: [
          { url: "images/outfit-formal.jpg", isMain: true },
          { url: "images/garment-shirt.jpg", isMain: false },
        ],
        description:
          "Breathable long-staple cotton formal shirt tailored with a structured spread collar and clean button placket.",
        isAvailable: true,
        isActive: true,
        isNewArrival: true,
        isBestSeller: true,
        popularity: 98,
      },
      {
        productCode: "PROD002",
        name: "Sand Pure Linen Casual Shirt",
        slug: "sand-pure-linen-casual-shirt",
        category: catMap["casual-shirts"]._id,
        categoryName: catMap["casual-shirts"].name,
        originalPrice: 2799,
        discountPrice: 2199,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [
          { name: "Warm Sand", hex: "#D4C3AA" },
          { name: "Sage Olive", hex: "#5D6654" },
        ],
        images: [{ url: "images/prod-linen-shirt.jpg", isMain: true }],
        description:
          "Enzyme-washed pure flax linen shirt that stays cool and airy throughout warm afternoons.",
        isAvailable: true,
        isActive: true,
        isNewArrival: false,
        isBestSeller: true,
        popularity: 91,
      },
      {
        productCode: "PROD003",
        name: "Charcoal Pleated Formal Trouser",
        slug: "charcoal-pleated-formal-trouser",
        category: catMap["trousers"]._id,
        categoryName: catMap["trousers"].name,
        originalPrice: 3699,
        discountPrice: 2999,
        sizes: ["30", "32", "34", "36", "38"],
        colors: [{ name: "Charcoal Grey", hex: "#2F3134" }],
        images: [
          { url: "images/prod-trouser.jpg", isMain: true },
          { url: "images/garment-trouser.jpg", isMain: false },
        ],
        description:
          "Smart double-pleated formal trousers designed for a clean front fall and relaxed thigh room.",
        isAvailable: true,
        isActive: true,
        isNewArrival: true,
        isBestSeller: true,
        popularity: 94,
      },
      {
        productCode: "PROD004",
        name: "Dark Indigo Slim-Tapered Jeans",
        slug: "dark-indigo-slim-tapered-jeans",
        category: catMap["jeans"]._id,
        categoryName: catMap["jeans"].name,
        originalPrice: 3499,
        discountPrice: 2799,
        sizes: ["30", "32", "34", "36"],
        colors: [{ name: "Deep Indigo", hex: "#1C2436" }],
        images: [{ url: "images/prod-denim.jpg", isMain: true }],
        description:
          "Clean dark-wash indigo denim crafted with subtle 1% stretch for everyday comfort.",
        isAvailable: true,
        isActive: true,
        isNewArrival: false,
        isBestSeller: true,
        popularity: 87,
      },
      {
        productCode: "PROD005",
        name: "Midnight Velvet Evening Blazer",
        slug: "midnight-velvet-evening-blazer",
        category: catMap["party-wear"]._id,
        categoryName: catMap["party-wear"].name,
        originalPrice: 8999,
        discountPrice: 6999,
        sizes: ["S", "M", "L", "XL"],
        colors: [{ name: "Midnight Black", hex: "#121316" }],
        images: [
          { url: "images/outfit-party.jpg", isMain: true },
          { url: "images/prod-party-suit.jpg", isMain: false },
        ],
        description:
          "Rich cotton-velvet evening blazer with satin peak lapels built for receptions and parties.",
        isAvailable: true,
        isActive: true,
        isNewArrival: true,
        isBestSeller: true,
        popularity: 96,
      },
      {
        productCode: "PROD006",
        name: "Ivory Embroidered Bandhgala Suit",
        slug: "ivory-embroidered-bandhgala-suit",
        category: catMap["ethnic-wear"]._id,
        categoryName: catMap["ethnic-wear"].name,
        originalPrice: 10999,
        discountPrice: 8999,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [{ name: "Ivory Gold", hex: "#EAE0CC" }],
        images: [
          { url: "images/outfit-ethnic.jpg", isMain: true },
          { url: "images/prod-ethnic-kurta.jpg", isMain: false },
        ],
        description:
          "Signature festive Bandhgala set crafted with tonal thread embroidery and brushed brass buttons.",
        isAvailable: true,
        isActive: true,
        isNewArrival: true,
        isBestSeller: true,
        popularity: 99,
      },
    ];

    await Product.insertMany(sampleProducts);
    console.log(`Seeded ${sampleProducts.length} sample products.`);
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
