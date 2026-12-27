import { Link } from "react-router-dom";

export default function Dashboard() {
  return (
    <main className="container page-section">
      <h1>Admin Dashboard</h1>
      <p className="muted">Jeeva Traders store management</p>

      <div className="admin-grid">
        <Link to="/admin/products" className="admin-card">
          <h2>Manage Products</h2>
          <p>Add, edit and manage inventory.</p>
        </Link>
        <Link to="/admin/orders" className="admin-card">
          <h2>Manage Orders</h2>
          <p>Review and update customer orders.</p>
        </Link>
        <Link to="/admin/customers" className="admin-card">
          <h2>Manage Customers</h2>
          <p>View customer information.</p>
        </Link>
        <Link to="/admin/wholesale" className="admin-card">
          <h2>Wholesale Approvals</h2>
          <p>Review wholesale applications.</p>
        </Link>
      </div>
    </main>
  );
}
