import { Link } from "react-router-dom";
import "./About.css";

export default function About() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="container about-hero-content">
          <span className="about-tag">WELCOME TO JEEVA TRADERS</span>
          <h1>Quality Textiles for Everyone</h1>
          <p>
            Your trusted destination for retail and wholesale textile
            collections. Explore clothing and fabrics for every generation.
          </p>
          <Link to="/products" className="about-btn">
            Explore Our Products
          </Link>
        </div>
      </section>

      <section className="container about-section">
        <div className="about-story">
          <span className="about-label">WHO WE ARE</span>
          <h2>About Jeeva Traders</h2>
          <p>
            Jeeva Traders is a retail and wholesale textile shop located at ABC
            Market, Shop No. 47, Bargur, Tamil Nadu.
          </p>
          <p>
            We offer a variety of textile products for men, women and kids,
            along with fabric collections. Our goal is to make textile shopping
            convenient for individual and bulk buyers.
          </p>
        </div>

        <div className="about-highlight">
          <span className="about-highlight-icon">✦</span>
          <h3>Textile Collections for Every Need</h3>
          <p>
            Discover clothing and fabric collections for everyday shopping and
            wholesale requirements.
          </p>
        </div>
      </section>

      <section className="about-products">
        <div className="container">
          <div className="about-heading">
            <span className="about-label">OUR COLLECTIONS</span>
            <h2>What We Offer</h2>
            <p>Explore our textile categories.</p>
          </div>

          <div className="about-category-grid">
            <div className="about-category">
              <span>01</span>
              <h3>Men's Wear</h3>
              <p>Clothing collections for men.</p>
              <Link to="/products/men">Explore Collection →</Link>
            </div>

            <div className="about-category">
              <span>02</span>
              <h3>Women's Wear</h3>
              <p>Fashion and clothing collections for women.</p>
              <Link to="/products/women">Explore Collection →</Link>
            </div>

            <div className="about-category">
              <span>03</span>
              <h3>Kids Wear</h3>
              <p>Clothing collections for kids.</p>
              <Link to="/products/kids">Explore Collection →</Link>
            </div>

            <div className="about-category">
              <span>04</span>
              <h3>Fabrics</h3>
              <p>Fabric collections for different needs.</p>
              <Link to="/products/fabrics">Explore Collection →</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container about-section about-why">
        <span className="about-label">WHY CHOOSE US</span>
        <h2>A Convenient Textile Shopping Experience</h2>

        <div className="about-benefits">
          <div>
            <span>✓</span>
            <h3>Retail & Wholesale</h3>
            <p>Shopping options for individual and bulk customers.</p>
          </div>

          <div>
            <span>✓</span>
            <h3>Multiple Collections</h3>
            <p>Products for men, women, kids and fabric buyers.</p>
          </div>

          <div>
            <span>✓</span>
            <h3>Easy Online Shopping</h3>
            <p>Browse products and place orders through our website.</p>
          </div>

          <div>
            <span>✓</span>
            <h3>Customer Support</h3>
            <p>Contact us for product and order enquiries.</p>
          </div>
        </div>
      </section>

      <section className="about-contact">
        <div className="container">
          <span className="about-label">VISIT OUR SHOP</span>
          <h2>We Welcome You to Jeeva Traders</h2>
          <p>ABC Market, Shop No. 47, Bargur, Tamil Nadu.</p>
          <div className="about-contact-buttons">
            <Link to="/products" className="about-btn">
              Shop Now
            </Link>
            <Link to="/contact" className="about-btn about-btn-outline">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
