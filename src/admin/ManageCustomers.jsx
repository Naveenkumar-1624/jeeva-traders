import { useEffect, useState } from "react";
import axios from "axios";

export default function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const token = localStorage.getItem("jt-token");

        const response = await axios.get("/api/auth/admin/customers", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCustomers(response.data.customers || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load customer information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  return (
    <main className="container page-section">
      <h1>Manage Customers</h1>

      <p>
        Total Registered Customers: <strong>{customers.length}</strong>
      </p>

      {loading && <p>Loading customers...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && customers.length === 0 && (
        <div className="empty-state">
          <p>No registered customers found.</p>
        </div>
      )}

      {!loading && !error && customers.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Account Type</th>
                <th>Wholesale Status</th>
                <th>Registered Date</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer, index) => (
                <tr key={customer._id}>
                  <td>{index + 1}</td>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.role}</td>
                  <td>
                    {customer.role === "wholesale"
                      ? customer.wholesaleApproved
                        ? "Approved"
                        : "Pending"
                      : "Not Applicable"}
                  </td>
                  <td>
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
