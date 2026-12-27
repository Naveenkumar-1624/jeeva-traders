import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useShop();

  const navigate = useNavigate();

  const isWishlisted = wishlist.some((item) => item.id === product.id);

  function handleAddToCart() {
    addToCart(product);
    navigate("/cart");
  }

  return (
    <article className="product-card">
      <div className="product-image">
        <Link to={`/product/${product.id}`}>
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <div className="empty-state">No product image</div>
          )}
        </Link>

        <button
          type="button"
          className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
        >
          <Heart size={19} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>

        <Link to={`/product/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <strong className="product-price">
          ₹{product.price.toLocaleString("en-IN")}
        </strong>

        <p className="stock-text">
          {product.stock > 0 ? `In stock: ${product.stock}` : "Out of stock"}
        </p>

        <button
          type="button"
          className="add-cart-btn"
          disabled={product.stock < 1}
          onClick={handleAddToCart}
        >
          <ShoppingCart size={17} />
          Add to Cart
        </button>
      </div>
    </article>
  );
}
