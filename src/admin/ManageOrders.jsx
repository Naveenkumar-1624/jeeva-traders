import { useEffect, useState } from "react";
import "./ManageOrders.css";

const getOrderStatus = (order) =>
  String(order.orderStatus || order.status || "PLACED").toUpperCase();

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchOrders() {
      try {
        const token = localStorage.getItem("jt-token");

        if (!token) {
          throw new Error("Please login as admin.");
        }

        const response = await fetch("/api/orders/admin/all", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load orders.");
        }

        const fetchedOrders = Array.isArray(data) ? data : data.orders || [];

        if (!cancelled) {
          setOrders(fetchedOrders);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleStatusChange(orderId, orderStatus) {
    setError("");
    setUpdatingId(orderId);

    try {
      const token = localStorage.getItem("jt-token");

      if (!token) {
        throw new Error("Please login as admin.");
      }

      const response = await fetch(`/api/orders/admin/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update order.");
      }

      const updatedOrder = data.order || data;

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                ...updatedOrder,
                orderStatus:
                  updatedOrder.orderStatus ||
                  updatedOrder.status ||
                  orderStatus,
              }
            : order,
        ),
      );
    } catch (err) {
      setError(err.message || "Unable to update order.");
    } finally {
      setUpdatingId("");
    }
  }

  if (loading) {
    return (
      <main className="container page-section orders-page">
        <h1>Manage Orders</h1>
        <p>Loading customer orders...</p>
      </main>
    );
  }

  return (
    <main className="container page-section orders-page">
      <header className="orders-header">
        <div>
          <h1>Manage Orders</h1>
          <p>View customer orders and manage delivery status.</p>
        </div>

        <div className="orders-count">{orders.length} Orders</div>
      </header>

      {error && (
        <div className="order-error" role="alert">
          {error}
        </div>
      )}

      {!error && orders.length === 0 && (
        <div className="orders-empty">
          <h2>No orders available</h2>
          <p>Customer orders will appear here.</p>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => {
          const status = getOrderStatus(order);
          const items = order.items || order.products || [];

          const customer = order.user || {};

          return (
            <article className="order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <span className="order-label">ORDER ID</span>
                  <h2>#{order._id}</h2>
                </div>

                <span className={`order-status status-${status.toLowerCase()}`}>
                  {status}
                </span>
              </div>

              <div className="order-date">
                <strong>Date:</strong>{" "}
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleString("en-IN")
                  : "Not available"}
              </div>

              <div className="order-section">
                <h3>Customer Details</h3>

                <div className="order-info-grid">
                  <p>
                    <strong>Name</strong>
                    <span>{customer.name || "Customer unavailable"}</span>
                  </p>

                  <p>
                    <strong>Email</strong>
                    <span>{customer.email || "Not available"}</span>
                  </p>

                  <p>
                    <strong>Phone</strong>
                    <span>{customer.phone || "Not available"}</span>
                  </p>
                </div>
              </div>

              <div className="order-section">
                <h3>Order Products</h3>

                {items.length === 0 ? (
                  <p>No products found in this order.</p>
                ) : (
                  <div className="order-products">
                    {items.map((item, index) => {
                      const name = item.product?.name || item.name || "Product";

                      const quantity = item.quantity || 1;

                      const price = Number(
                        item.price ?? item.product?.price ?? 0,
                      );

                      return (
                        <div
                          className="order-product-row"
                          key={`${order._id}-${index}`}
                        >
                          <span>
                            {name} × {quantity}
                          </span>

                          <strong>
                            ₹{(price * quantity).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="order-total">
                  <span>Total Amount</span>
                  <strong>
                    ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <div className="order-section">
                <h3>Payment & Delivery</h3>

                <div className="order-info-grid">
                  <p>
                    <strong>Payment</strong>
                    <span>{order.paymentMethod || "N/A"}</span>
                  </p>

                  <p>
                    <strong>Payment Status</strong>
                    <span className="payment-pending">
                      {order.paymentStatus || "PENDING"}
                    </span>
                  </p>

                  <p>
                    <strong>Delivery</strong>
                    <span>
                      {order.deliveryMethod === "HOME_DELIVERY"
                        ? "Home Delivery"
                        : "Shop Pickup"}
                    </span>
                  </p>
                </div>

                {(order.shippingAddress || order.address) && (
                  <p className="order-address">
                    <strong>Address:</strong>{" "}
                    {order.shippingAddress || order.address}
                  </p>
                )}
              </div>

              <div className="order-update-section">
                <div>
                  <h3>Update Order Status</h3>
                  <p>Choose the latest status of this order.</p>
                </div>

                <select
                  value={status}
                  disabled={updatingId === order._id}
                  onChange={(event) =>
                    handleStatusChange(order._id, event.target.value)
                  }
                >
                  <option value="PLACED">Placed</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>

                {updatingId === order._id && (
                  <p className="order-updating">Updating order status...</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
