import { Link } from "react-router-dom";

const categories = [
  { name: "All Products", path: "/products" },
  { name: "Men's Wear", path: "/products/men" },
  { name: "Women's Wear", path: "/products/women" },
  { name: "Kids Wear", path: "/products/kids" },
  { name: "Fabrics", path: "/products/fabrics" },
];

export default function CategoryBar() {
  return (
    <nav className="category-bar">
      <div className="container category-links">
        {categories.map((category) => (
          <Link key={category.path} to={category.path}>
            {category.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
