import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function Cart() {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useShop();

  if (!cart.length) {
    return (
      <main className="container page-section empty-state">
        <h1>Your cart is empty</h1>
        <Link className="primary-btn" to="/products">
          Start Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <h1>Shopping Cart</h1>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p>₹{item.price.toLocaleString("en-IN")}</p>
                <div className="quantity-controls">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <button
                  className="text-btn"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>
              </div>
              <b>₹{(item.price * item.quantity).toLocaleString("en-IN")}</b>
            </div>
          ))}
        </div>

        <aside className="order-summary">
          <h2>Order Summary</h2>
          <p>
            Subtotal <b>₹{cartTotal.toLocaleString("en-IN")}</b>
          </p>
          <p>
            Delivery charges <b>Calculated at checkout</b>
          </p>
          <hr />
          <h3>Total: ₹{cartTotal.toLocaleString("en-IN")}</h3>
          <Link to="/checkout" className="primary-btn">
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </main>
  );
}
