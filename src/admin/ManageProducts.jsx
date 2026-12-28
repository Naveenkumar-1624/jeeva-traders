import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

const initialForm = {
  name: "",
  category: "men",
  description: "",
  price: "",
  wholesalePrice: "",
  stock: "",
  image: "",
};

const api = axios.create({
  baseURL: "/api/products",
});

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("jt-token")}`,
    },
  });

  // Load products from MongoDB
  const loadProducts = useCallback(async (signal) => {
    try {
      setError("");

      const response = await api.get("/", {
        signal,
        params: {
          _t: Date.now(),
        },
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });

      const data = response.data;

      // DEBUG: Check API response in browser Console
      console.log("PRODUCT DEBUG:", {
        isArray: Array.isArray(data),
        length: data?.length,
        data: data,
      });

      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data?.products)
          ? data.products
          : Array.isArray(data?.data)
            ? data.data
            : [];

      console.log("PRODUCT LIST DEBUG:", {
        count: productList.length,
        products: productList,
      });

      setProducts(productList);
    } catch (err) {
      if (err.code === "ERR_CANCELED") return;

      console.error("PRODUCT API ERROR:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load products.",
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Initial product loading
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      loadProducts(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadProducts]);

  // Search products
  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return products;

    return products.filter((product) =>
      [product.name, product.category, product._id, product.id]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [products, search]);

  // Form input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Reset form
  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  // Edit product
  function handleEdit(product) {
    setEditingId(product._id || product.id);

    setForm({
      name: product.name || "",
      category: product.category || "men",
      description: product.description || "",
      price: product.price ?? "",
      wholesalePrice: product.wholesalePrice ?? "",
      stock: product.stock ?? "",
      image: product.images?.[0] || product.image || "",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Add or update product
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const productData = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      wholesalePrice: Number(form.wholesalePrice),
      stock: Number(form.stock),
      images: form.image.trim() ? [form.image.trim()] : [],
    };

    if (
      !productData.name ||
      !productData.description ||
      !Number.isFinite(productData.price) ||
      productData.price <= 0 ||
      !Number.isFinite(productData.wholesalePrice) ||
      productData.wholesalePrice < 0 ||
      !Number.isInteger(productData.stock) ||
      productData.stock < 0
    ) {
      setError("Please enter valid product details.");
      setSaving(false);
      return;
    }

    try {
      if (editingId) {
        await api.put(`/${editingId}`, productData, getAuthConfig());

        setMessage("Product updated successfully!");
      } else {
        await api.post("/", productData, getAuthConfig());

        setMessage("Product added successfully!");
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      console.error("SAVE PRODUCT ERROR:", err);

      setError(err.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  // Delete product
  async function handleDelete(product) {
    const productId = product._id || product.id;

    if (!productId) {
      setError("Product ID is missing. Cannot delete this product.");
      return;
    }

    const confirmed = window.confirm(
      `Delete this product permanently?\n\nName: ${product.name}\nCategory: ${product.category}\nID: ${productId}\n\nThis action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(productId);
    setError("");
    setMessage("");

    try {
      await api.delete(`/${productId}`, getAuthConfig());

      setProducts((previous) =>
        previous.filter((item) => (item._id || item.id) !== productId),
      );

      if (editingId === productId) {
        resetForm();
      }

      setMessage(`${product.name} deleted successfully!`);
    } catch (err) {
      console.error("DELETE PRODUCT ERROR:", err);

      setError(err.response?.data?.message || "Unable to delete product.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="container page-section">
      <h1>Manage Products</h1>

      <p className="muted">
        Add, edit, search and delete products stored in MongoDB.
      </p>

      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="success-message">
          {message}
        </p>
      )}

      <section className="admin-form-section">
        <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="product-name">Product Name</label>
            <input
              id="product-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          <div>
            <label htmlFor="product-category">Category</label>
            <select
              id="product-category"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="kids">Kids</option>
              <option value="fabrics">Fabrics</option>
            </select>
          </div>

          <div>
            <label htmlFor="product-description">Description</label>
            <textarea
              id="product-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter product description"
              required
            />
          </div>

          <div>
            <label htmlFor="product-price">Retail Price (₹)</label>
            <input
              id="product-price"
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="product-wholesale">Wholesale Price (₹)</label>
            <input
              id="product-wholesale"
              name="wholesalePrice"
              type="number"
              min="0"
              step="0.01"
              value={form.wholesalePrice}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="product-stock">Stock Quantity</label>
            <input
              id="product-stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="product-image">Product Image Path</label>
            <input
              id="product-image"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="/products/men/01-men-s-casual-shirt.png"
            />
          </div>

          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
                ? "Update Product"
                : "Add Product"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </form>
      </section>

      <section>
        <h2>
          Product Inventory ({products.length}) | Loading: {String(loading)} |
          Filtered: {filteredProducts.length}
        </h2>

        <label htmlFor="product-search">Search products</label>

        <input
          id="product-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, category or product ID..."
        />

        {loading ? (
          <p>Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p>No matching products found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Retail Price</th>
                  <th>Wholesale Price</th>
                  <th>Stock</th>
                  <th>Product ID</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const productId = product._id || product.id;

                  return (
                    <tr key={productId}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>₹{product.price}</td>
                      <td>₹{product.wholesalePrice}</td>
                      <td>{product.stock}</td>
                      <td>
                        <small>{productId}</small>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={deletingId === productId}
                          onClick={() => handleDelete(product)}
                        >
                          {deletingId === productId ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
