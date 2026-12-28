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

          <h3>Contact Numbers</h3>
          <p>
            <a href="tel:+919486491495">+91 94864 91495</a>
          </p>
          <p>
            <a href="tel:+918778481654">+91 87784 81654</a>
          </p>

          <h3>WhatsApp</h3>
          <p>
            <a
              href="https://wa.me/919486491495"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp - 94864 91495
            </a>
          </p>
          <p>
            <a
              href="https://wa.me/918778481654"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp - 87784 81654
            </a>
          </p>

          <p>Email: info@jeevatraders.com</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Jeeva Traders. All rights reserved.
      </div>
    </footer>
  );
}
