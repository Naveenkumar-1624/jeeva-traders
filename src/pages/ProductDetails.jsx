import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function ProductDetails() {
  const { id } = useParams();

  const { products, addToCart, user, loading, productError } = useShop();

  const [quantity, setQuantity] = useState(1);

  if (loading) {
    return (
      <main className="container page-section">
        <h2>Loading product...</h2>
      </main>
    );
  }

  if (productError) {
    return (
      <main className="container page-section">
        <h2>Unable to load products</h2>
        <p>{productError}</p>
      </main>
    );
  }

  const product = products.find((item) => item.id === id);

  if (!product) {
    return (
      <main className="container page-section">
        <h2>Product not found</h2>
        <Link to="/products">Back to products</Link>
      </main>
    );
  }

  const isWholesale = user?.role === "wholesale" && user?.wholesaleApproved;

  const price = isWholesale ? product.wholesalePrice : product.price;

  return (
    <main className="container page-section">
      <div className="breadcrumb">
        <Link to="/">Home</Link> / <Link to="/products">Products</Link> /{" "}
        {product.name}
      </div>

      <div className="details-layout">
        {product.image ? (
          <img
            className="details-image"
            src={product.image}
            alt={product.name}
          />
        ) : (
          <div className="empty-state">No product image</div>
        )}

        <div className="details-info">
          <span className="product-category">{product.category}</span>

          <h1>{product.name}</h1>

          <h2 className="product-price">₹{price.toLocaleString("en-IN")}</h2>

          <p>{product.description}</p>

          <p>
            <b>Available stock:</b> {product.stock}
          </p>

          <p>
            <b>Sizes:</b> {product.sizes.join(", ") || "Not specified"}
          </p>

          <p>
            <b>Colours:</b> {product.colors.join(", ") || "Not specified"}
          </p>

          <label className="field-label">Quantity</label>

          <input
            className="quantity-input"
            type="number"
            min="1"
            max={product.stock}
            value={quantity}
            onChange={(event) =>
              setQuantity(
                Math.max(
                  1,
                  Math.min(product.stock, Number(event.target.value) || 1),
                ),
              )
            }
          />

          <button
            className="primary-btn"
            disabled={product.stock < 1}
            onClick={() => addToCart(product, quantity)}
          >
            Add to Cart
          </button>

          {isWholesale && (
            <p className="muted">
              Wholesale pricing is shown for your approved account.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
