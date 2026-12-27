import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h2>JEEVA TRADERS</h2>
          <p>Your family destination for quality clothing and fabrics.</p>
        </div>

        <div>
          <h3>Shop</h3>
          <Link to="/products/men">Men's Wear</Link>
          <Link to="/products/women">Women's Wear</Link>
          <Link to="/products/kids">Kids Wear</Link>
          <Link to="/products/fabrics">Fabrics</Link>
        </div>

        <div>
          <h3>Customer Service</h3>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/orders">My Orders</Link>
        </div>

        <div>
          <h3>Visit Our Shop</h3>
          <p>ABC Market, Shop No. 47</p>
          <p>Bargur, Tamil Nadu, India</p>
          <p>WhatsApp: +91 9486491495</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Jeeva Traders. All rights reserved.
      </div>
    </footer>
  );
}
