import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function Register() {
  const { setUser } = useShop();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    accountType: "retail",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          role: form.accountType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      localStorage.setItem("jt-token", data.token);
      setUser(data.user);

      navigate("/account");
    } catch (err) {
      setError(err.message || "Unable to register. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container page-section">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p className="muted">Register for your Jeeva Traders account.</p>

        {error && <p className="error-text">{error}</p>}

        <label>Full Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          pattern="[0-9]{10}"
          maxLength="10"
          placeholder="10-digit mobile number"
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          minLength="6"
          required
        />

        <label>Account Type</label>
        <select
          name="accountType"
          value={form.accountType}
          onChange={handleChange}
        >
          <option value="retail">Retail Customer</option>
          <option value="wholesale">Wholesale Application</option>
        </select>

        {form.accountType === "wholesale" && (
          <p className="muted">
            Wholesale pricing will be available after admin approval.
          </p>
        )}

        <button className="primary-btn" type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>

        <p>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}
