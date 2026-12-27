import { Link } from "react-router-dom";
import { Search, ShoppingCart, Heart, User } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function Navbar() {
  const { cartCount, user } = useShop();

  return (
    <header className="navbar">
      <div className="nav-main container">
        <Link to="/" className="brand">
          <span className="brand-mark">JT</span>
          <span>
            JEEVA <b>TRADERS</b>
          </span>
        </Link>

        <form className="search-box" action="/products">
          <input
            name="search"
            type="search"
            placeholder="Search shirts, sarees, fabrics..."
          />
          <button aria-label="Search">
            <Search size={20} />
          </button>
        </form>

        <div className="nav-actions">
          <Link to="/wishlist" aria-label="Wishlist">
            <Heart />
          </Link>
          <Link to="/cart" className="cart-link">
            <ShoppingCart />
            <span>Cart ({cartCount})</span>
          </Link>
          <Link to={user ? "/account" : "/login"}>
            <User />
            <span>{user ? "Account" : "Login"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
