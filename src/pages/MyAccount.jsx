import { Link, useNavigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function MyAccount() {
  const { user, logout } = useShop();
  const navigate = useNavigate();

  return (
    <main className="container page-section">
      <h1>My Account</h1>
      <div className="account-card">
        <h2>Hello, {user?.name}</h2>
        <p>{user?.email}</p>
        <p>Account type: {user?.role}</p>
        {user?.role === "wholesale" && (
          <p>
            Wholesale status:{" "}
            {user.wholesaleApproved ? "Approved" : "Pending approval"}
          </p>
        )}
        <div className="account-links">
          <Link to="/orders">My Orders</Link>
          <Link to="/wishlist">My Wishlist</Link>
          <Link to="/cart">My Cart</Link>
        </div>
        <button
          className="secondary-btn"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          Logout
        </button>
      </div>
    </main>
  );
}
