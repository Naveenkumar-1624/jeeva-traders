import { useEffect, useState } from "react";
import axios from "axios";

export default function WholesaleApprovals() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [approvingId, setApprovingId] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem("jt-token");

        if (!token) {
          throw new Error("Please login as admin.");
        }

        const response = await axios.get("/api/auth/admin/wholesale/pending", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (active) {
          setCustomers(response.data.customers || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load wholesale applications.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      active = false;
    };
  }, []);

  const handleApprove = async (customerId) => {
    try {
      setError("");
      setMessage("");
      setApprovingId(customerId);

      const token = localStorage.getItem("jt-token");

      await axios.patch(
        `/api/auth/wholesale/approve/${customerId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setCustomers((current) =>
        current.filter((customer) => customer._id !== customerId),
      );

      setMessage("Wholesale customer approved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to approve wholesale customer.",
      );
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <main className="container page-section">
      <h1>Wholesale Applications</h1>

      <p>
        Pending Applications: <strong>{customers.length}</strong>
      </p>

      {message && <p className="success-message">{message}</p>}

      {error && <p className="error-message">{error}</p>}

      {loading && <p>Loading wholesale applications...</p>}

      {!loading && !error && customers.length === 0 && (
        <div className="empty-state">
          <p>No pending wholesale applications found.</p>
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
                <th>Applied Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer, index) => (
                <tr key={customer._id}>
                  <td>{index + 1}</td>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone || "-"}</td>
                  <td>
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={approvingId === customer._id}
                      onClick={() => handleApprove(customer._id)}
                    >
                      {approvingId === customer._id
                        ? "Approving..."
                        : "Approve"}
                    </button>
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
