import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";

export default function Wishlist() {
  const { wishlist } = useShop();

  return (
    <main className="container page-section">
      <h1>My Wishlist</h1>
      {wishlist.length ? (
        <div className="product-grid">
          {wishlist.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>Your wishlist is empty.</p>
          <Link className="primary-btn" to="/products">
            Explore Products
          </Link>
        </div>
      )}
    </main>
  );
}
