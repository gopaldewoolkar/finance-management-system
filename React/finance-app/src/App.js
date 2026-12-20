import React, { useState, useEffect, useCallback } from "react";
import api from "./api";

const initialFormData = {
  amount: "",
  category: "",
  description: "",
  is_income: false,
  date: "",
};

const ROWS_PER_PAGE = 5;

const App = () => {
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch transactions from FastAPI
  const fetchTransactions = useCallback(async () => {
    try {
      const response = await api.get("/transactions/");

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid transaction response.");
      }

      setTransactions(response.data);
      setError("");

      return response.data;
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setError("Unable to fetch transactions.");
      throw err;
    }
  }, []);

  // Fetch transactions when the component loads
  useEffect(() => {
    fetchTransactions().catch(() => {});
  }, [fetchTransactions]);

  // Handle form input changes
  const handleInputChange = (event) => {
    const { name, type, value, checked } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle form submission
  const handleForm = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    const payload = {
      ...formData,
      amount,
      category: formData.category.trim(),
      description: formData.description.trim(),
    };

    setIsSubmitting(true);
    setError("");

    try {
      // Save transaction
      await api.post("/transactions/", payload);

      // Reset form after successful submission
      setFormData({ ...initialFormData });
      setCurrentPage(1);

      // Refresh transaction history
      try {
        await fetchTransactions();
      } catch {
        setError(
          "Transaction saved successfully, but unable to refresh the transaction list.",
        );
      }
    } catch (err) {
      console.error("Error saving transaction:", err);
      setError("Unable to save transaction. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate pagination
  const totalPages = Math.ceil(transactions.length / ROWS_PER_PAGE);

  // Keep the displayed page within the valid range
  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));

  const indexOfLastRow = safeCurrentPage * ROWS_PER_PAGE;
  const indexOfFirstRow = indexOfLastRow - ROWS_PER_PAGE;

  const currentTransactions = transactions.slice(
    indexOfFirstRow,
    indexOfLastRow,
  );

  // Navigate between pages
  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-primary">
        <div className="container-fluid">
          <span className="navbar-brand">Finance App</span>
        </div>
      </nav>

      <div className="container mt-4">
        {/* Transaction Form */}
        <form onSubmit={handleForm}>
          {/* Amount */}
          <div className="mb-3">
            <label htmlFor="amount" className="form-label">
              Amount
            </label>

            <input
              type="number"
              step="0.01"
              min="0.01"
              className="form-control"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              placeholder="Enter amount"
              required
            />
          </div>

          {/* Category */}
          <div className="mb-3">
            <label htmlFor="category" className="form-label">
              Category
            </label>

            <input
              type="text"
              className="form-control"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              placeholder="Enter category"
              required
            />
          </div>

          {/* Description */}
          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description
            </label>

            <input
              type="text"
              className="form-control"
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter description"
              required
            />
          </div>

          {/* Income Checkbox */}
          <div className="mb-3 form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="is_income"
              name="is_income"
              checked={formData.is_income}
              onChange={handleInputChange}
            />

            <label htmlFor="is_income" className="form-check-label">
              Income?
            </label>
          </div>

          {/* Date */}
          <div className="mb-3">
            <label htmlFor="date" className="form-label">
              Date
            </label>

            <input
              type="date"
              className="form-control"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}

        {/* Transaction Table */}
        <h4 className="mt-5 mb-3">Transaction History</h4>

        <div
          className="table-responsive"
          style={{
            maxHeight: "350px",
            overflowY: "auto",
          }}
        >
          <table className="table table-striped table-bordered table-hover">
            <thead className="table-primary">
              <tr>
                <th>Amount</th>
                <th>Category</th>
                <th>Description</th>
                <th>Income?</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {currentTransactions.length > 0 ? (
                currentTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.amount}</td>
                    <td>{transaction.category}</td>
                    <td>{transaction.description}</td>
                    <td>{transaction.is_income ? "Yes" : "No"}</td>
                    <td>{transaction.date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-3" aria-label="Transaction pagination">
            <ul className="pagination justify-content-center flex-wrap">
              {/* Previous Button */}
              <li
                className={`page-item ${
                  safeCurrentPage === 1 ? "disabled" : ""
                }`}
              >
                <button
                  type="button"
                  className="page-link"
                  onClick={() => handlePageChange(safeCurrentPage - 1)}
                  disabled={safeCurrentPage === 1}
                >
                  Previous
                </button>
              </li>

              {/* Page Numbers */}
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNumber = index + 1;

                return (
                  <li
                    key={pageNumber}
                    className={`page-item ${
                      safeCurrentPage === pageNumber ? "active" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="page-link"
                      onClick={() => handlePageChange(pageNumber)}
                      aria-current={
                        safeCurrentPage === pageNumber ? "page" : undefined
                      }
                    >
                      {pageNumber}
                    </button>
                  </li>
                );
              })}

              {/* Next Button */}
              <li
                className={`page-item ${
                  safeCurrentPage === totalPages ? "disabled" : ""
                }`}
              >
                <button
                  type="button"
                  className="page-link"
                  onClick={() => handlePageChange(safeCurrentPage + 1)}
                  disabled={safeCurrentPage === totalPages}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        )}

        {/* Transaction Count */}
        <p className="text-center text-muted">
          {transactions.length > 0
            ? `Showing ${indexOfFirstRow + 1}-${Math.min(
                indexOfLastRow,
                transactions.length,
              )} of ${transactions.length} transactions`
            : "0 transactions"}
        </p>
      </div>
    </div>
  );
};

export default App;
