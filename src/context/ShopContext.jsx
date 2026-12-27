/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const ShopContext = createContext(null);

// Read data from localStorage safely
function getStorageData(key, fallback) {
  try {
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : fallback;
  } catch {
    return fallback;
  }
}

// Convert MongoDB product into frontend format
function formatProduct(product) {
  return {
    ...product,
    id: String(product._id || product.id),
    image: product.images?.[0] || product.image || "",
    images: product.images || [],
    sizes: product.sizes || [],
    colors: product.colors || [],
    price: Number(product.price) || 0,
    wholesalePrice: Number(product.wholesalePrice) || 0,
    stock: Number(product.stock) || 0,
  };
}

export function ShopProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productError, setProductError] = useState("");

  const [cart, setCart] = useState(() => getStorageData("jt-cart", []));

  const [wishlist, setWishlist] = useState(() =>
    getStorageData("jt-wishlist", []),
  );

  const [user, setUser] = useState(() => getStorageData("jt-user", null));

  // Load products from MongoDB
  const loadProducts = useCallback(async (signal) => {
    try {
      setProductError("");

      const response = await fetch("/api/products", { signal });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      // Support array and object API responses
      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
          ? data.products
          : Array.isArray(data.data)
            ? data.data
            : [];

      if (!productList.length) {
        console.warn("Products API response:", data);
      }

      const formattedProducts = productList.map(formatProduct);

      if (signal?.aborted) return;

      setProducts(formattedProducts);

      // Refresh saved cart items
      setCart((current) =>
        current.flatMap((item) => {
          const product = formattedProducts.find(
            (product) => product.id === String(item.id),
          );

          if (!product || product.stock < 1) {
            return [];
          }

          return [
            {
              ...product,
              quantity: Math.min(Number(item.quantity) || 1, product.stock),
            },
          ];
        }),
      );

      // Refresh wishlist
      setWishlist((current) =>
        current.flatMap((item) => {
          const product = formattedProducts.find(
            (product) => product.id === String(item.id),
          );

          return product ? [product] : [];
        }),
      );
    } catch (error) {
      if (error.name === "AbortError") return;

      console.error("Product loading error:", error);

      if (!signal?.aborted) {
        setProductError(error.message);
        setProducts([]);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Fetch products when ShopProvider mounts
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
  // Save cart
  useEffect(() => {
    localStorage.setItem("jt-cart", JSON.stringify(cart));
  }, [cart]);

  // Save wishlist
  useEffect(() => {
    localStorage.setItem("jt-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Save user
  useEffect(() => {
    localStorage.setItem("jt-user", JSON.stringify(user));
  }, [user]);

  // Add product to cart
  function addToCart(product, quantity = 1) {
    const validProduct = products.find(
      (item) => item.id === String(product.id),
    );

    if (
      !validProduct ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      validProduct.stock < 1
    ) {
      return false;
    }

    setCart((current) => {
      const found = current.find((item) => item.id === validProduct.id);

      const currentQuantity = found ? found.quantity : 0;

      const newQuantity = Math.min(
        currentQuantity + quantity,
        validProduct.stock,
      );

      if (found) {
        return current.map((item) =>
          item.id === validProduct.id
            ? { ...validProduct, quantity: newQuantity }
            : item,
        );
      }

      return [...current, { ...validProduct, quantity: newQuantity }];
    });

    return true;
  }

  // Remove product from cart
  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item.id !== String(id)));
  }

  // Update cart quantity
  function updateQuantity(id, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return;
    }

    const product = products.find((item) => item.id === String(id));

    if (!product) return;

    setCart((current) =>
      current.map((item) =>
        item.id === product.id
          ? {
              ...item,
              quantity: Math.min(quantity, product.stock),
            }
          : item,
      ),
    );
  }

  // Add or remove wishlist product
  function toggleWishlist(product) {
    const validProduct = products.find(
      (item) => item.id === String(product.id),
    );

    if (!validProduct) return;

    setWishlist((current) =>
      current.some((item) => item.id === validProduct.id)
        ? current.filter((item) => item.id !== validProduct.id)
        : [...current, validProduct],
    );
  }

  // Clear cart
  function clearCart() {
    setCart([]);
  }

  // Logout
  function logout() {
    localStorage.removeItem("jt-token");
    localStorage.removeItem("jt-user");
    setUser(null);
  }

  // Cart count
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Cart total
  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <ShopContext.Provider
      value={{
        products,
        loading,
        productError,
        cart,
        wishlist,
        user,
        setUser,
        logout,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleWishlist,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

// Custom hook
export function useShop() {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error("useShop must be used inside ShopProvider");
  }

  return context;
}
