import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

export default function Checkout() {
  const { cart, cartTotal, user } = useShop();
  const navigate = useNavigate();

  const [delivery, setDelivery] = useState("home");
  const [payment, setPayment] = useState("cod");
  const [fullName, setFullName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function placeOrder(event) {
    event.preventDefault();
    setError("");

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    if (delivery === "home" && !address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("jt-token");

      if (!token) {
        throw new Error("Please login again to place your order.");
      }

      // Load Razorpay Checkout before creating an online order.
      if (payment === "online") {
        const loaded = await loadRazorpayScript();

        if (!loaded) {
          throw new Error(
            "Unable to load Razorpay. Please check your internet connection.",
          );
        }
      }

      // Create the Jeeva Traders order.
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            product: item.id,
            quantity: item.quantity,
          })),
          paymentMethod:
            payment === "cod"
              ? "COD"
              : payment === "whatsapp"
                ? "WHATSAPP"
                : "ONLINE",
          deliveryMethod: delivery === "home" ? "HOME_DELIVERY" : "SHOP_PICKUP",
          address: delivery === "home" ? address.trim() : "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to place order.");
      }

      // COD and WhatsApp orders
      if (payment !== "online") {
        alert("Your order has been placed successfully!");
        navigate("/orders");
        return;
      }

      // Open Razorpay payment window.
      if (!data.razorpayOrderId || !data.keyId || !data.orderId) {
        throw new Error("Razorpay order details are missing.");
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Jeeva Traders",
        description: "Payment for your Jeeva Traders order",
        order_id: data.razorpayOrderId,

        prefill: {
          name: fullName,
          contact: phone,
        },

        theme: {
          color: "#14532D",
        },

        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await fetch("/api/orders/verify-payment", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.message || "Payment verification failed.",
              );
            }

            alert("Payment successful! Your order is confirmed.");
            navigate("/orders");
          } catch (err) {
            setError(
              `${err.message} Your order may still be pending. Please check My Orders before paying again.`,
            );
          }
        },

        modal: {
          ondismiss: function () {
            setError(
              "Payment window closed. Your order is still pending. You can check My Orders.",
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (paymentResponse) {
        setError(
          paymentResponse.error?.description ||
            "Payment failed. Please try again.",
        );
      });

      razorpay.open();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <main className="container page-section">
        <h2>
          Please <Link to="/login">login</Link> to checkout.
        </h2>
      </main>
    );
  }

  if (!cart.length) {
    return (
      <main className="container page-section">
        <h2>
          Your cart is empty. <Link to="/products">Shop now</Link>
        </h2>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <h1>Checkout</h1>

      <form className="form-card checkout-card" onSubmit={placeOrder}>
        <h2>Delivery Details</h2>

        <label>Full Name</label>
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <label>Phone Number</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          pattern="[0-9]{10}"
          maxLength="10"
          placeholder="10-digit mobile number"
          required
        />

        <label>Delivery Address</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required={delivery === "home"}
          rows="3"
          placeholder="Enter your full address"
          disabled={delivery === "pickup"}
        />

        <h2>Delivery Method</h2>

        <label className="radio-label">
          <input
            type="radio"
            checked={delivery === "home"}
            onChange={() => setDelivery("home")}
          />
          Home Delivery
        </label>

        <label className="radio-label">
          <input
            type="radio"
            checked={delivery === "pickup"}
            onChange={() => setDelivery("pickup")}
          />
          Shop Pickup – ABC Market, Shop No. 47, Bargur
        </label>

        <h2>Payment Method</h2>

        <label className="radio-label">
          <input
            type="radio"
            checked={payment === "cod"}
            onChange={() => setPayment("cod")}
          />
          Cash on Delivery
        </label>

        <label className="radio-label">
          <input
            type="radio"
            checked={payment === "whatsapp"}
            onChange={() => setPayment("whatsapp")}
          />
          Arrange Order Through WhatsApp
        </label>

        <label className="radio-label">
          <input
            type="radio"
            checked={payment === "online"}
            onChange={() => setPayment("online")}
          />
          Online Payment (Razorpay)
        </label>

        <h3>Order Total: ₹{cartTotal.toLocaleString("en-IN")}</h3>

        {error && <p className="error-text">{error}</p>}

        <button className="primary-btn" type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : payment === "online"
              ? "Pay with Razorpay"
              : "Place Order"}
        </button>
      </form>
    </main>
  );
}
