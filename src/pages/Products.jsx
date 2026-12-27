import { useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";
import { Search, SlidersHorizontal, X } from "lucide-react";

const titles = {
  men: "Men's Wear",
  women: "Women's Wear",
  kids: "Kids Wear",
  fabrics: "Fabrics",
};

export default function Products() {
  const { category } = useParams();
  const { products = [] } = useShop();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState("default");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  const sizes = useMemo(
    () =>
      [...new Set(products.flatMap((product) => product.sizes || []))].sort(),
    [products],
  );

  const colors = useMemo(
    () =>
      [...new Set(products.flatMap((product) => product.colors || []))].sort(),
    [products],
  );

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const productName = String(product.name || "").toLowerCase();
      const searchText = search.toLowerCase().trim();

      const productCategory = String(product.category || "").toLowerCase();
      const selectedCategory = String(category || "").toLowerCase();

      const matchesCategory =
        !selectedCategory || productCategory === selectedCategory;

      const matchesSearch = productName.includes(searchText);

      const price = Number(product.price) || 0;

      const matchesMinPrice = minPrice === "" || price >= Number(minPrice);

      const matchesMaxPrice = maxPrice === "" || price <= Number(maxPrice);

      const matchesSize =
        !selectedSize || (product.sizes || []).includes(selectedSize);

      const matchesColor =
        !selectedColor || (product.colors || []).includes(selectedColor);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesSize &&
        matchesColor
      );
    });

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (sort === "name") {
      result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    if (sort === "newest") {
      result.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    }

    return result;
  }, [
    products,
    category,
    search,
    sort,
    minPrice,
    maxPrice,
    selectedSize,
    selectedColor,
  ]);

  const clearFilters = () => {
    setSearch("");
    setSort("default");
    setMinPrice("");
    setMaxPrice("");
    setSelectedSize("");
    setSelectedColor("");
  };

  const hasFilters =
    search ||
    minPrice !== "" ||
    maxPrice !== "" ||
    selectedSize ||
    selectedColor ||
    sort !== "default";

  return (
    <main className="container page-section products-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link> / {titles[category] || "All Products"}
      </div>

      <div className="products-heading">
        <div>
          <h1>{titles[category] || "All Products"}</h1>
          <p className="muted">Explore our clothing and fabric collection.</p>
        </div>

        <div className="products-count">
          {filteredProducts.length} Products Found
        </div>
      </div>

      <div className="product-search-box">
        <Search size={20} />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products by name..."
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <section className="advanced-filters">
        <div className="filters-title">
          <h2>
            <SlidersHorizontal size={19} />
            Filters
          </h2>

          {hasFilters && (
            <button
              type="button"
              className="clear-filters-btn"
              onClick={clearFilters}
            >
              Clear All
            </button>
          )}
        </div>

        <div className="filters-grid">
          <div className="filter-group">
            <label htmlFor="min-price">Minimum Price (₹)</label>
            <input
              id="min-price"
              type="number"
              min="0"
              placeholder="Min price"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="max-price">Maximum Price (₹)</label>
            <input
              id="max-price"
              type="number"
              min="0"
              placeholder="Max price"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="product-size">Select Size</label>
            <select
              id="product-size"
              value={selectedSize}
              onChange={(event) => setSelectedSize(event.target.value)}
            >
              <option value="">All Sizes</option>
              {sizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="product-color">Select Colour</label>
            <select
              id="product-color"
              value={selectedColor}
              onChange={(event) => setSelectedColor(event.target.value)}
            >
              <option value="">All Colours</option>
              {colors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="product-sort">Sort Products</label>
            <select
              id="product-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="default">Recommended</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>
      </section>

      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={40} />
          <h2>No Products Found</h2>
          <p>Try changing your search or filter options.</p>

          <button type="button" className="primary-btn" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      )}
    </main>
  );
}
