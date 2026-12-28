import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  RefreshCw,
  Package,
  Truck,
  CheckCircle,
  Download,
  MessageCircle,
} from "lucide-react";

const SHOP_WHATSAPP_NUMBERS = [
  { label: "+91 94864 91495", number: "919486491495" },
  { label: "+91 87784 81654", number: "918778481654" },
];

const trackingSteps = [
  {
    status: "PLACED",
    title: "Order Placed",
    description: "Your order has been received.",
    icon: Package,
  },
  {
    status: "CONFIRMED",
    title: "Order Confirmed",
    description: "Your order has been confirmed by Jeeva Traders.",
    icon: CheckCircle,
  },
  {
    status: "SHIPPED",
    title: "Order Shipped",
    description: "Your order is on the way.",
    icon: Truck,
  },
  {
    status: "DELIVERED",
    title: "Order Delivered",
    description: "Your order has been delivered successfully.",
    icon: CheckCircle,
  },
];

const formatPrice = (price) => `₹${Number(price || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getOrderProducts = (order) => order.items || order.products || [];

const getProductName = (item) => item.product?.name || item.name || "Product";

const getProductPrice = (item) => item.price ?? item.product?.price ?? 0;

const getProductQuantity = (item) => item.quantity || 1;

const getOrderStatus = (order) =>
  String(order.orderStatus || order.status || "PLACED").toUpperCase();

// WhatsApp order details
const sendOrderToWhatsApp = (order, whatsappNumber) => {
  const products = getOrderProducts(order);

  const productDetails = products
    .map(
      (item) =>
        `${getProductName(item)} x ${getProductQuantity(item)} - ${formatPrice(
          getProductPrice(item) * getProductQuantity(item),
        )}`,
    )
    .join("\n");

  const message = `Hello Jeeva Traders,

I want to know about my order.

Order ID: ${order._id}
Order Status: ${getOrderStatus(order)}
Payment Method: ${order.paymentMethod || "N/A"}
Payment Status: ${order.paymentStatus || "PENDING"}

Products:
${productDetails}

Total Amount: ${formatPrice(order.totalAmount)}

Thank you.`;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    message,
  )}`;

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
};

// Download A4 invoice
const downloadInvoice = (order) => {
  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const products = getOrderProducts(order);

    const pageWidth = 210;
    const margin = 15;
    const rightEdge = 195;

    let y = 20;

    const money = (amount) =>
      `INR ${Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(21);
    doc.setTextColor(20, 83, 45);

    doc.text("JEEVA TRADERS", 105, y, {
      align: "center",
    });

    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);

    doc.text("ABC Textiles Market, Shop No. 47, Bargur", 105, y, {
      align: "center",
    });

    y += 6;

    doc.setFontSize(8);

    doc.text("Phone: +91 94864 91495 | +91 87784 81654", 105, y, {
      align: "center",
    });

    y += 5;

    doc.text("WhatsApp: +91 94864 91495 | +91 87784 81654", 105, y, {
      align: "center",
    });

    y += 13;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(20, 83, 45);

    doc.text("ORDER INVOICE", margin, y);

    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(40, 40, 40);

    const details = [
      `Order ID: ${order._id}`,
      `Order Date: ${formatDate(order.createdAt)}`,
      `Order Status: ${getOrderStatus(order)}`,
      `Payment Method: ${order.paymentMethod || "N/A"}`,
      `Payment Status: ${order.paymentStatus || "PENDING"}`,
      `Delivery: ${order.deliveryMethod || "N/A"}`,
    ];

    details.forEach((detail) => {
      doc.text(detail, margin, y);
      y += 6;
    });

    const address = `Delivery Address: ${
      order.shippingAddress || order.address || "Shop Pickup"
    }`;

    const addressLines = doc.splitTextToSize(address, 180);

    doc.text(addressLines, margin, y);

    y += addressLines.length * 5 + 10;

    const drawHeader = () => {
      doc.setFillColor(20, 83, 45);
      doc.rect(margin, y - 5, 180, 10, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);

      doc.text("Product", 18, y + 1);

      doc.text("Qty", 116, y + 1, {
        align: "center",
      });

      doc.text("Unit Price", 151, y + 1, {
        align: "right",
      });

      doc.text("Subtotal", 192, y + 1, {
        align: "right",
      });

      doc.setTextColor(0, 0, 0);

      y += 11;
    };

    drawHeader();

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);

    let calculatedTotal = 0;

    products.forEach((item) => {
      const name = getProductName(item);
      const quantity = getProductQuantity(item);
      const price = Number(getProductPrice(item));
      const subtotal = price * quantity;

      calculatedTotal += subtotal;

      const productLines = doc.splitTextToSize(name, 88);
      const rowHeight = Math.max(9, productLines.length * 5 + 3);

      if (y + rowHeight > 255) {
        doc.addPage();
        y = 20;
        drawHeader();

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
      }

      doc.text(productLines, 18, y);

      doc.text(String(quantity), 116, y, {
        align: "center",
      });

      doc.text(money(price), 151, y, {
        align: "right",
      });

      doc.text(money(subtotal), 192, y, {
        align: "right",
      });

      y += rowHeight;

      doc.setDrawColor(220, 220, 220);
      doc.line(margin, y - 2, rightEdge, y - 2);
    });

    const totalAmount =
      order.totalAmount !== undefined && order.totalAmount !== null
        ? Number(order.totalAmount)
        : calculatedTotal;

    if (y + 35 > 270) {
      doc.addPage();
      y = 25;
    } else {
      y += 8;
    }

    doc.setFillColor(248, 248, 248);
    doc.roundedRect(margin, y - 6, 180, 19, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(20, 83, 45);

    doc.text("TOTAL AMOUNT", 20, y + 5);

    doc.text(money(totalAmount), 190, y + 5, {
      align: "right",
    });

    y += 28;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(90, 90, 90);

    doc.text("Thank you for shopping with Jeeva Traders!", pageWidth / 2, y, {
      align: "center",
    });

    doc.save(`Jeeva-Traders-Invoice-${order._id}.pdf`);
  } catch (error) {
    console.error("Invoice generation error:", error);
    alert("Invoice generation failed. Check the browser console.");
  }
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      }

      setError("");

      const token = localStorage.getItem("jt-token");

      if (!token) {
        throw new Error("Please login to view your orders.");
      }

      const response = await fetch("/api/orders/my-orders", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders.");
      }

      const fetchedOrders = Array.isArray(data) ? data : data.orders || [];

      setOrders(fetchedOrders);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      try {
        const token = localStorage.getItem("jt-token");

        if (!token) {
          throw new Error("Please login to view your orders.");
        }

        const response = await fetch("/api/orders/my-orders", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch orders.");
        }

        const fetchedOrders = Array.isArray(data) ? data : data.orders || [];

        if (isMounted) {
          setOrders(fetchedOrders);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    const interval = setInterval(loadOrders, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <div className="orders-loading">
        <RefreshCw className="spin" size={25} />
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <div>
          <h1>My Orders</h1>
          <p>View your orders and track their delivery status.</p>
        </div>

        <button
          className="refresh-btn"
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
        >
          <RefreshCw size={17} className={refreshing ? "spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="orders-error">
          <p>{error}</p>
        </div>
      )}

      {!error && orders.length === 0 && (
        <div className="empty-orders">
          <Package size={55} />
          <h2>No Orders Yet</h2>
          <p>You have not placed any orders yet.</p>

          <Link to="/products" className="shop-now-btn">
            Start Shopping
          </Link>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => {
          const status = getOrderStatus(order);

          const currentStep = trackingSteps.findIndex(
            (step) => step.status === status,
          );

          const isCancelled = status === "CANCELLED";
          const products = getOrderProducts(order);

          return (
            <div className="order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <h2>Order #{order._id}</h2>
                  <p>Order Date: {formatDate(order.createdAt)}</p>
                </div>

                <span className={`order-status status-${status.toLowerCase()}`}>
                  {status}
                </span>
              </div>

              <div className="order-information">
                <div>
                  <span>Payment</span>
                  <strong>{order.paymentMethod || "N/A"}</strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong>{order.paymentStatus || "PENDING"}</strong>
                </div>

                <div>
                  <span>Delivery</span>
                  <strong>{order.deliveryMethod || "N/A"}</strong>
                </div>

                <div>
                  <span>Delivery Address</span>
                  <strong>
                    {order.shippingAddress || order.address || "Shop Pickup"}
                  </strong>
                </div>
              </div>

              <div className="order-tracking">
                <h3>Order Tracking</h3>

                {isCancelled ? (
                  <div className="cancelled-message">
                    <h4>Order Cancelled</h4>
                    <p>This order has been cancelled.</p>
                  </div>
                ) : (
                  <div className="tracking-timeline">
                    {trackingSteps.map((step, index) => {
                      const completed = index <= currentStep;
                      const active = index === currentStep;
                      const Icon = step.icon;

                      return (
                        <div
                          className={`tracking-step ${
                            completed ? "completed" : "pending"
                          } ${active ? "active" : ""}`}
                          key={step.status}
                        >
                          <div className="tracking-icon">
                            <Icon size={20} />
                          </div>

                          <div className="tracking-content">
                            <h4>{step.title}</h4>

                            <p>
                              {completed
                                ? step.description
                                : "Waiting for this step."}
                            </p>

                            <small>{completed ? "Completed" : "Pending"}</small>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="order-products">
                <h3>Ordered Products</h3>

                {products.map((item, index) => {
                  const quantity = getProductQuantity(item);
                  const price = getProductPrice(item);

                  return (
                    <div
                      className="order-product-item"
                      key={item._id || item.product?._id || index}
                    >
                      <div>
                        <h4>{getProductName(item)}</h4>
                        <p>Quantity: {quantity}</p>
                      </div>

                      <strong>{formatPrice(price * quantity)}</strong>
                    </div>
                  );
                })}
              </div>

              <div className="order-total">
                <span>Total Amount</span>
                <strong>{formatPrice(order.totalAmount)}</strong>
              </div>

              <div className="order-actions">
                <button
                  className="invoice-btn"
                  onClick={() => downloadInvoice(order)}
                >
                  <Download size={17} />
                  Download Invoice
                </button>

                <div className="whatsapp-options">
                  {SHOP_WHATSAPP_NUMBERS.map((item) => (
                    <button
                      className="whatsapp-btn"
                      key={item.number}
                      onClick={() => sendOrderToWhatsApp(order, item.number)}
                    >
                      <MessageCircle size={17} />
                      WhatsApp {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
