import { Link } from "react-router-dom";
import {
  Truck,
  ShieldCheck,
  Headset,
  ShoppingBag,
  ArrowRight,
  Store,
} from "lucide-react";

import HeroBanner from "../components/HeroBanner";
import ProductCard from "../components/ProductCard";
import { useShop } from "../context/ShopContext";

const categories = [
  {
    title: "Men's Wear",
    description: "Discover men's fashion",
    path: "/products/men",
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=700",
  },
  {
    title: "Women's Wear",
    description: "Explore women's collections",
    path: "/products/women",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
  },
  {
    title: "Kids Wear",
    description: "Comfort and style for kids",
    path: "/products/kids",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=700",
  },
  {
    title: "Fabrics",
    description: "Quality fabrics for every need",
    path: "/products/fabrics",
    image: "https://images.unsplash.com/photo-1604881988758-f76ad2f7aac1?w=700",
  },
];

export default function Home() {
  const { products = [] } = useShop();

  const featuredProducts = products.slice(0, 8);

  const newArrivals = [...products]
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 4);

  return (
    <main className="home-page">
      {/* Hero Banner */}
      <HeroBanner />

      {/* Customer Benefits */}
      <section className="home-benefits container">
        <div className="benefit-item">
          <Truck size={27} />
          <div>
            <h3>Convenient Delivery</h3>
            <p>Home delivery and shop pickup</p>
          </div>
        </div>

        <div className="benefit-item">
          <ShieldCheck size={27} />
          <div>
            <h3>Secure Shopping</h3>
            <p>Convenient payment options</p>
          </div>
        </div>

        <div className="benefit-item">
          <Headset size={27} />
          <div>
            <h3>Customer Support</h3>
            <p>We're here to help you</p>
          </div>
        </div>

        <div className="benefit-item">
          <Store size={27} />
          <div>
            <h3>Retail & Wholesale</h3>
            <p>Shopping for every customer</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section container home-categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE OUR STORE</span>
            <h2>Shop by Category</h2>
            <p>Find the right collection for every occasion.</p>
          </div>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to={category.path}
              className="category-card"
              key={category.title}
            >
              <img src={category.image} alt={category.title} loading="lazy" />

              <div className="category-overlay">
                <div>
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                </div>
                <span className="category-arrow">
                  <ArrowRight size={20} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section container home-featured">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>Featured Products</h2>
            <p>Explore our clothing and fabric collection.</p>
          </div>

          <Link to="/products" className="view-all">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="home-empty-state">
            <ShoppingBag size={35} />
            <h3>Products Coming Soon</h3>
            <p>Our collection will be available shortly.</p>
          </div>
        )}
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="home-new-arrivals">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">FRESH COLLECTION</span>
                <h2>New Arrivals</h2>
                <p>Take a look at our latest additions.</p>
              </div>

              <Link to="/products" className="view-all">
                Explore More <ArrowRight size={17} />
              </Link>
            </div>

            <div className="product-grid">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Wholesale Promotion */}
      <section className="wholesale-banner">
        <div className="container wholesale-content">
          <div className="wholesale-text">
            <span className="eyebrow">FOR BUSINESS CUSTOMERS</span>

            <h2>Looking for Wholesale Prices?</h2>

            <p>
              Buy in bulk with wholesale pricing. Register for a wholesale
              account and submit your application.
            </p>
          </div>

          <Link to="/register" className="wholesale-apply-btn">
            Apply for Wholesale
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Final Shopping CTA */}
      <section className="home-bottom-cta container">
        <div>
          <span className="eyebrow">JEEVA TRADERS</span>
          <h2>Find Something You Love</h2>
          <p>Explore our collections and start shopping today.</p>
        </div>

        <Link to="/products" className="primary-btn">
          Start Shopping
          <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}
