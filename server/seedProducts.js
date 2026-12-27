const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const Product = require("./models/Product");

const categories = [
  {
    category: "men",
    names: [
      "Men's Casual Shirt",
      "Men's Formal Shirt",
      "Men's Polo T-Shirt",
      "Men's Round Neck T-Shirt",
      "Men's Check Shirt",
      "Men's Cotton Trousers",
      "Men's Casual Jeans",
      "Men's Printed Shirt",
      "Men's Striped T-Shirt",
      "Men's Casual Wear",
      "Men's Cotton Shorts",
      "Men's Sports Shorts",
      "Men's Boxer Shorts",
      "Men's Three-Quarter Pants",
      "Men's Track Pants",
      "Men's Jogger Pants",
      "Men's Cargo Pants",
      "Men's Cotton Lungis",
      "Men's Dhoti",
      "Men's Cotton Vests",
      "Men's Innerwear Briefs",
      "Men's Innerwear Trunks",
      "Men's Cotton Nightwear",
      "Men's Linen Shirt",
      "Men's Denim Jacket",
    ],
    prices: [
      599, 699, 399, 349, 649, 799, 999, 599, 449, 699, 399, 449, 299, 499, 599,
      699, 899, 299, 399, 199, 149, 199, 499, 899, 1299,
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    category: "women",
    names: [
      "Women's Cotton Kurti",
      "Women's Floral Dress",
      "Women's Traditional Saree",
      "Women's Printed Kurti",
      "Women's Casual Dress",
      "Women's Anarkali Dress",
      "Women's Cotton Top",
      "Women's Designer Saree",
      "Women's Long Kurti",
      "Women's Party Wear Dress",
      "Women's Cotton Leggings",
      "Women's Ankle-Length Leggings",
      "Women's Churidar Leggings",
      "Women's Jeggings",
      "Women's Palazzo Pants",
      "Women's Rayon Pants",
      "Women's Straight-Cut Pants",
      "Women's Cotton Nighty",
      "Women's Feeding Nighty",
      "Women's Night Suit",
      "Women's Petticoat",
      "Women's Camisole",
      "Women's Cotton Innerwear",
      "Women's Readymade Blouse",
      "Women's Cotton Dupatta",
    ],
    prices: [
      599, 899, 1299, 699, 799, 1199, 499, 1499, 799, 1399, 299, 349, 399, 499,
      599, 499, 549, 499, 599, 699, 199, 249, 299, 399, 249,
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    category: "kids",
    names: [
      "Boys Casual T-Shirt",
      "Girls Party Wear Dress",
      "Boys Cotton Shirt",
      "Girls Floral Dress",
      "Boys Polo T-Shirt",
      "Kids Denim Outfit",
      "Girls Cotton Frock",
      "Boys Casual Shirt",
      "Kids Printed T-Shirt",
      "Kids Traditional Outfit",
      "Boys Cotton Shorts",
      "Girls Cotton Leggings",
      "Boys Track Pants",
      "Girls Night Suit",
      "Kids Innerwear Set",
      "Boys Dungarees",
      "Girls Pattu Pavadai",
      "Boys Kurta Pyjama",
      "Girls Sharara Set",
      "Baby Cotton Romper",
      "Baby Sleeping Suit",
      "Kids Raincoat",
      "Kids Winter Thermal Set",
      "Girls Denim Skirt",
      "Kids Cotton Nightwear",
    ],
    prices: [
      299, 699, 399, 599, 349, 799, 499, 449, 299, 899, 249, 199, 399, 449, 299,
      599, 999, 699, 899, 349, 499, 599, 499, 399, 449,
    ],
    sizes: ["2Y", "4Y", "6Y", "8Y", "10Y"],
  },
  {
    category: "fabrics",
    names: [
      "Printed Cotton Fabric",
      "Plain Cotton Fabric",
      "Checkered Cotton Fabric",
      "Floral Print Fabric",
      "Soft Linen Fabric",
      "Striped Cotton Fabric",
      "Polka Dot Fabric",
      "Premium Satin Fabric",
      "Traditional Print Fabric",
      "Designer Cotton Fabric",
      "Premium Linen Fabric",
      "Raymond Suiting Fabric",
      "Raymond Shirting Fabric",
      "Cotton Shirting Fabric",
      "Cotton Suiting Fabric",
      "Poly Cotton Fabric",
      "Denim Fabric",
      "Terry Cotton Fabric",
      "Oxford Fabric",
      "Poplin Fabric",
      "Twill Fabric",
      "Khadi Cotton Fabric",
      "Polyester Suiting Fabric",
      "Viscose Fabric",
      "Crepe Fabric",
    ],
    prices: [
      180, 150, 200, 220, 250, 190, 210, 280, 230, 240, 350, 650, 550, 280, 320,
      220, 350, 260, 300, 250, 280, 300, 230, 270, 290,
    ],
    sizes: ["1 metre", "2 metres", "5 metres"],
  },
];

// Generate image path using category and product name.
const makeImagePath = (category, name, index) => {
  const number = String(index + 1).padStart(2, "0");

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `/products/${category}/${number}-${slug}.png`;
};

const seedProducts = async () => {
  try {
    await connectDB();

    let addedCount = 0;
    let updatedCount = 0;

    for (const group of categories) {
      const products = [];

      for (let index = 0; index < group.names.length; index++) {
        const name = group.names[index];
        const price = group.prices[index];

        const imagePath = makeImagePath(group.category, name, index);

        const existingProduct = await Product.findOne({
          name,
          category: group.category,
        });

        if (existingProduct) {
          // Update only the image path.
          await Product.updateOne(
            { _id: existingProduct._id },
            { $set: { images: [imagePath] } },
          );

          updatedCount++;
          continue;
        }

        // Add products that do not already exist.
        products.push({
          name,
          category: group.category,
          description:
            group.category === "fabrics"
              ? "Quality fabric. Price is per metre."
              : "Comfortable and stylish clothing from Jeeva Traders.",
          price,
          wholesalePrice: Math.round(price * 0.75),
          stock: 20,
          images: [imagePath],
          sizes: group.sizes,
          colors: ["As shown in product photo"],
          isActive: true,
        });
      }

      if (products.length > 0) {
        await Product.insertMany(products);
        addedCount += products.length;
      }

      console.log(`${group.category}: ${products.length} new products added`);
    }

    console.log("--------------------------------");
    console.log(`New products added: ${addedCount}`);
    console.log(`Existing products updated: ${updatedCount}`);
    console.log("Target: 25 products per category.");
    console.log("Total target: 100 products.");
    console.log("--------------------------------");

    process.exit(0);
  } catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exit(1);
  }
};

seedProducts();
