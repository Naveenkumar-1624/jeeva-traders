import { Link } from "react-router-dom";

export default function HeroBanner() {
  return (
    <section className="hero">
      <div className="container hero-content">
        <div className="hero-text">
          <span className="eyebrow">WELCOME TO JEEVA TRADERS</span>
          <h1>Style for Every Day. Quality for Every Family.</h1>
          <p>
            Discover clothing and fabrics for men, women and kids. Retail and
            wholesale shopping in one place.
          </p>
          <Link to="/products" className="primary-btn">
            Explore Collection
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=1000"
            alt="Clothing collection"
          />
        </div>
      </div>
    </section>
  );
}
