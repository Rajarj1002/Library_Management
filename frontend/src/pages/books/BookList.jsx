import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { Search, Plus, BookOpen, CheckCircle, XCircle, ArrowRight, Bookmark, Filter } from "lucide-react";

const STANDARD_CATEGORIES = [
  "Computer Science",
  "Artificial Intelligence & ML",
  "Data Science & Big Data",
  "Cyber Security & Cryptography",
  "Cloud Computing & DevOps",
  "Web & Mobile Development",
  "Database Systems",
  "Computer Networks & IoT",
  "Software Engineering",
  "Electronics & Hardware",
  "Mechanical Engineering",
  "Civil Engineering",
  "Mathematics & Statistics",
  "Physics & Applied Sciences",
  "Business & Management",
  "Competitive Exams & Career",
];

export default function BookList() {
  const { isStaff, isStudent } = useAuth();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState(
    STANDARD_CATEGORIES.map((name, idx) => ({ category_id: `std_${idx}`, name }))
  );
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  // Add Book Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [newBook, setNewBook] = useState({
    title: "",
    isbn: "",
    subtitle: "",
    author_name: "",
    category_id: "",
    new_category_name: "",
    edition: "1st Edition",
    publication_year: 2024,
    shelf_location: "Rack CS-01 / Shelf A",
    copies_count: 2,
  });

  const fetchBooks = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (selectedCategory) params.category_id = selectedCategory;
    if (availableOnly) params.available_only = true;

    api
      .get("/books", { params })
      .then((res) => {
        if (res.data.success) {
          setBooks(res.data.data.items || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const fetchCategories = () => {
    api
      .get("/books/meta/categories")
      .then((res) => {
        if (res.data.success && res.data.data) {
          const dbCategories = res.data.data;
          const dbNames = new Set(dbCategories.map((c) => c.name.toLowerCase()));
          const extraDefaults = STANDARD_CATEGORIES.filter(
            (name) => !dbNames.has(name.toLowerCase())
          ).map((name, i) => ({ category_id: `std_${i}`, name }));
          setCategories([...dbCategories, ...extraDefaults]);
        }
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchBooks();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search, selectedCategory, availableOnly]);

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      const selectedObj = categories.find((c) => String(c.category_id) === String(newBook.category_id));
      const payload = {
        ...newBook,
        category_name: selectedObj ? selectedObj.name : "",
        new_category_name: isCustomCategory
          ? newBook.new_category_name
          : (selectedObj ? selectedObj.name : ""),
      };
      if (String(payload.category_id).startsWith("std_")) {
        payload.category_id = null;
      }
      const res = await api.post("/books", payload);
      if (res.data.success) {
        setShowAddModal(false);
        setIsCustomCategory(false);
        setNewBook({
          title: "",
          isbn: "",
          subtitle: "",
          author_name: "",
          category_id: "",
          new_category_name: "",
          edition: "1st Edition",
          publication_year: 2024,
          shelf_location: "Rack CS-01 / Shelf A",
          copies_count: 2,
        });
        fetchCategories();
        fetchBooks();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add book.");
    }
  };

  const handleReserve = async (bookId) => {
    try {
      const res = await api.post("/reservations", { book_id: bookId });
      if (res.data.success) {
        alert("Book successfully added to your reservation queue!");
        fetchBooks();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Reservation failed.");
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Knowledge Repository</span>
              <span className="text-muted small">&bull; {books.length} titles listed</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              Academic Book Catalogue
            </h3>
            <p className="text-muted small mb-0">
              Browse textbook collections, query ISBNs, and check live physical shelf availability
            </p>
          </div>
          {isStaff && (
            <button
              className="btn btn-primary btn-sm d-flex align-items-center gap-2 rounded-3 px-3 py-2 fw-semibold"
              onClick={() => setShowAddModal(true)}
            >
              <Plus size={18} />
              <span>Register New Book</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card bg-white shadow-sm border-0 p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white text-muted">
                <Search size={16} />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by title, author name, or ISBN..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-white text-muted">
                <Filter size={16} />
              </span>
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Academic Disciplines</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="col-12 col-md-3">
            <div className="form-check form-switch ps-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="availOnly"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                style={{ cursor: "pointer" }}
              />
              <label className="form-check-label small fw-semibold text-dark ms-1" htmlFor="availOnly" style={{ cursor: "pointer" }}>
                In-Stock Available Only
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Books Grid */}
      {loading ? (
        <div className="d-flex flex-column align-items-center justify-content-center py-5">
          <div className="spinner-border text-primary mb-2" role="status"></div>
          <small className="text-muted">Searching library catalogue...</small>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-5 bg-white rounded-3 border shadow-sm p-4">
          <BookOpen size={48} className="text-muted mb-2" />
          <h5 className="text-dark fw-bold">No Books Found</h5>
          <p className="text-muted small mb-0">Try adjusting your keywords or selected category filter.</p>
        </div>
      ) : (
        <div className="row g-3">
          {books.map((book) => (
            <div key={book.book_id} className="col-12 col-sm-6 col-lg-4">
              <div className="card h-100 p-3 card-interactive border bg-white shadow-sm d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                  <span className="badge badge-blue text-truncate" style={{ maxWidth: "160px" }}>
                    {book.category_name || "General"}
                  </span>
                  {book.available_copies > 0 ? (
                    <span className="badge badge-success-soft d-flex align-items-center gap-1">
                      <CheckCircle size={12} />
                      <span>{book.available_copies} / {book.total_copies} Available</span>
                    </span>
                  ) : (
                    <span className="badge badge-danger-soft d-flex align-items-center gap-1">
                      <XCircle size={12} />
                      <span>Checked Out</span>
                    </span>
                  )}
                </div>

                <h5 className="fw-bold text-dark mb-1" style={{ fontSize: "1.05rem" }}>
                  {book.title}
                </h5>
                {book.subtitle && <p className="text-muted small mb-2 text-truncate">{book.subtitle}</p>}

                <div className="mt-auto pt-3 border-top small text-muted">
                  <div className="text-truncate mb-1">
                    <strong className="text-dark">Author:</strong> {book.authors?.map((a) => a.name).join(", ") || "Unknown"}
                  </div>
                  <div className="mb-1">
                    <strong className="text-dark">ISBN:</strong> <code>{book.isbn}</code>
                  </div>
                  <div>
                    <strong className="text-dark">Shelf:</strong> {book.shelf_location || "Central Stack"}
                  </div>
                </div>

                {/* Direct Accession Numbers Preview */}
                {book.copies && book.copies.length > 0 && (
                  <div className="mt-2 pt-2 border-top">
                    <span className="text-muted d-block small mb-1" style={{ fontSize: "11px", fontWeight: "600" }}>
                      Registered Barcodes:
                    </span>
                    <div className="d-flex flex-wrap gap-1">
                      {book.copies.slice(0, 4).map((c) => (
                        <span
                          key={c.copy_id}
                          className={`badge ${
                            c.status === "available"
                              ? "badge-success-soft"
                              : "bg-light text-secondary border"
                          }`}
                          style={{ fontSize: "11px" }}
                        >
                          {c.accession_number}
                        </span>
                      ))}
                      {book.copies.length > 4 && (
                        <span className="badge bg-light text-muted border" style={{ fontSize: "11px" }}>
                          +{book.copies.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-3 pt-2 d-flex gap-2">
                  <Link
                    to={`/books/${book.book_id}`}
                    className="btn btn-outline-primary btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-1 rounded-3"
                  >
                    <span>View Copies & Details</span>
                    <ArrowRight size={14} />
                  </Link>
                  {isStudent && book.available_copies === 0 && (
                    <button
                      onClick={() => handleReserve(book.book_id)}
                      className="btn btn-warning btn-sm d-flex align-items-center gap-1 rounded-3 fw-semibold text-dark"
                      title="Add to Reservation Queue"
                    >
                      <Bookmark size={14} />
                      <span>Reserve</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(15, 23, 42, 0.6)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header navbar-custom text-white py-3">
                <h5 className="modal-title fw-bold text-white d-flex align-items-center gap-2">
                  <BookOpen size={20} />
                  <span>Register Book into Catalogue</span>
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddModal(false)}></button>
              </div>
              <form onSubmit={handleAddBook}>
                <div className="modal-body p-4 row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold text-secondary">Book Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Modern Operating Systems"
                      required
                      value={newBook.title}
                      onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-secondary">ISBN *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="978-XXXXXXXXXX"
                      value={newBook.isbn}
                      onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-secondary">Author Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Andrew S. Tanenbaum"
                      value={newBook.author_name}
                      onChange={(e) => setNewBook({ ...newBook, author_name: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label className="form-label small fw-semibold text-secondary mb-0">Category</label>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-decoration-none text-primary fw-semibold"
                        style={{ fontSize: "11px" }}
                        onClick={() => {
                          setIsCustomCategory(!isCustomCategory);
                          if (!isCustomCategory) {
                            setNewBook({ ...newBook, category_id: "" });
                          }
                        }}
                      >
                        {isCustomCategory ? "← Existing Categories" : "+ Custom Category"}
                      </button>
                    </div>

                    {isCustomCategory ? (
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Type category name..."
                        required
                        value={newBook.new_category_name}
                        onChange={(e) => setNewBook({ ...newBook, new_category_name: e.target.value })}
                      />
                    ) : (
                      <select
                        className="form-select"
                        value={newBook.category_id}
                        onChange={(e) => {
                          if (e.target.value === "__new__") {
                            setIsCustomCategory(true);
                            setNewBook({ ...newBook, category_id: "" });
                          } else {
                            setNewBook({ ...newBook, category_id: e.target.value });
                          }
                        }}
                      >
                        <option value="">Select Academic Discipline</option>
                        <option value="__new__" className="fw-bold text-primary">+ Create New Category...</option>
                        {categories.map((c) => (
                          <option key={c.category_id} value={c.category_id}>{c.name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-secondary">Shelf Location</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Rack CS-01 / Shelf B"
                      value={newBook.shelf_location}
                      onChange={(e) => setNewBook({ ...newBook, shelf_location: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-secondary">Initial Physical Copies *</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      className="form-control"
                      required
                      value={newBook.copies_count}
                      onChange={(e) => setNewBook({ ...newBook, copies_count: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-secondary">Edition</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 4th Edition"
                      value={newBook.edition}
                      onChange={(e) => setNewBook({ ...newBook, edition: e.target.value })}
                    />
                  </div>
                </div>
                <div className="modal-footer bg-light px-4 py-3">
                  <button type="button" className="btn btn-outline-secondary btn-sm rounded-3" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm rounded-3 px-3 fw-semibold">
                    Save Book & Generate Barcodes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
