import React, { useEffect, useState } from "react";
import {
  getCenterInfo,
  getCourseById,
  getCourses,
  searchCourses,
} from "./api/courseApi";

function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export default function App() {
  const [center, setCenter] = useState(null);
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [courseMessage, setCourseMessage] = useState("");

  const [lookupId, setLookupId] = useState("");
  const [detailModal, setDetailModal] = useState({
    open: false,
    loading: false,
    course: null,
    error: "",
  });

  const loadCenter = async () => {
    try {
      const centerRes = await getCenterInfo();
      if (centerRes.ok && centerRes.payload?.data) {
        setCenter(centerRes.payload.data);
      }
    } catch {
      // Giữ tiêu đề mặc định nếu chưa kết nối được tới server
    }
  };

  const loadCourses = async (nextFilter = filter) => {
    setLoadingCourses(true);
    setCourseMessage("");
    setActiveSearch("");
    try {
      const res = await getCourses(nextFilter);
      if (res.ok) {
        setCourses(res.payload.data || []);
      } else {
        setCourses([]);
        setCourseMessage(
          res.payload.message || "Không thể tải danh sách khóa học."
        );
      }
    } catch {
      setCourses([]);
      setCourseMessage(
        "Không thể kết nối đến máy chủ. Vui lòng thử lại sau."
      );
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    loadCenter();
    loadCourses("all");
  }, []);

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setSearchTerm("");
    loadCourses(nextFilter);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      loadCourses(filter);
      return;
    }

    setLoadingCourses(true);
    setCourseMessage("");
    setActiveSearch(trimmed);
    try {
      const res = await searchCourses(trimmed);
      if (res.ok) {
        setCourses(res.payload.data || []);
      } else {
        setCourses([]);
        setCourseMessage(
          res.payload.message ||
            `Không tìm thấy khóa học phù hợp với "${trimmed}".`
        );
      }
    } catch {
      setCourses([]);
      setCourseMessage("Lỗi kết nối khi tìm kiếm khóa học.");
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleOpenDetail = async (id) => {
    setDetailModal({
      open: true,
      loading: true,
      course: null,
      error: "",
    });
    try {
      const res = await getCourseById(id);
      if (res.ok && res.payload?.data) {
        setDetailModal({
          open: true,
          loading: false,
          course: res.payload.data,
          error: "",
        });
      } else {
        setDetailModal({
          open: true,
          loading: false,
          course: null,
          error: res.payload?.message || "Không tìm thấy khóa học.",
        });
      }
    } catch {
      setDetailModal({
        open: true,
        loading: false,
        course: null,
        error: "Không thể kết nối đến máy chủ để xem chi tiết khóa học.",
      });
    }
  };

  const handleLookupById = (e) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    handleOpenDetail(lookupId.trim());
  };

  return (
    <div className="page">
      <header className="hero">
        <div className="container hero-content">
          <div>
            <span className="eyebrow">Hệ thống thông tin khóa học</span>
            <h1>{center?.name || "Trung tâm Đào tạo Tin học"}</h1>
            {center ? (
              <div className="center-meta">
                <span>📍 {center.address}</span>
                <span>📞 {center.phone}</span>
                <span>✉️ {center.email}</span>
              </div>
            ) : (
              <p className="muted-light">Đang tải thông tin trung tâm...</p>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <section className="toolbar">
          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Tìm khóa học theo tên (VD: React, Node, Python)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Tìm kiếm
            </button>
            {activeSearch && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchTerm("");
                  loadCourses(filter);
                }}
              >
                Xóa lọc
              </button>
            )}
          </form>

          <form className="lookup-form" onSubmit={handleLookupById}>
            <input
              type="text"
              placeholder="Tra theo mã ID..."
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary">
              Xem chi tiết
            </button>
          </form>
        </section>

        <section className="filter-bar">
          <div className="filter-tabs" role="tablist">
            <button
              type="button"
              className={`tab ${filter === "all" && !activeSearch ? "active" : ""}`}
              onClick={() => handleFilterChange("all")}
            >
              Tất cả khóa học
            </button>
            <button
              type="button"
              className={`tab ${filter === "open" && !activeSearch ? "active" : ""}`}
              onClick={() => handleFilterChange("open")}
            >
              Đang mở lớp
            </button>
            <button
              type="button"
              className={`tab ${filter === "closed" && !activeSearch ? "active" : ""}`}
              onClick={() => handleFilterChange("closed")}
            >
              Đã đóng
            </button>
          </div>
        </section>

        {loadingCourses ? (
          <div className="state-box">Đang tải danh sách khóa học...</div>
        ) : courseMessage ? (
          <div className="state-box warning">{courseMessage}</div>
        ) : (
          <>
            <p className="result-summary">
              {activeSearch
                ? `Tìm thấy ${courses.length} khóa học cho từ khóa "${activeSearch}".`
                : `Hiển thị ${courses.length} khóa học.`}
            </p>
            <section className="course-grid">
              {courses.map((course) => (
                <article key={course.id} className="course-card">
                  <div className="card-top">
                    <span className="course-id">Mã #{course.id}</span>
                    <span
                      className={`badge ${
                        course.status ? "badge-open" : "badge-closed"
                      }`}
                    >
                      {course.status ? "Đang mở lớp" : "Đã đóng"}
                    </span>
                  </div>

                  <h2 className="course-title">{course.courseName}</h2>
                  <p className="course-desc">{course.description}</p>

                  <div className="course-stats">
                    <div>
                      <span className="stat-label">Thời lượng</span>
                      <strong>{course.duration} giờ</strong>
                    </div>
                    <div>
                      <span className="stat-label">Học phí</span>
                      <strong className="tuition">
                        {formatCurrency(course.tuition)}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-card"
                    onClick={() => handleOpenDetail(course.id)}
                  >
                    Xem chi tiết khóa học
                  </button>
                </article>
              ))}
            </section>
          </>
        )}
      </main>

      {detailModal.open && (
        <div
          className="modal-backdrop"
          onClick={() => setDetailModal((prev) => ({ ...prev, open: false }))}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Chi tiết khóa học</h3>
              <button
                type="button"
                className="close-btn"
                aria-label="Đóng"
                onClick={() =>
                  setDetailModal((prev) => ({ ...prev, open: false }))
                }
              >
                ×
              </button>
            </div>

            {detailModal.loading ? (
              <p className="modal-body">Đang tải thông tin chi tiết...</p>
            ) : detailModal.error ? (
              <div className="modal-error">{detailModal.error}</div>
            ) : (
              detailModal.course && (
                <div className="modal-body">
                  <div className="card-top">
                    <span className="course-id">
                      Mã khóa học: #{detailModal.course.id}
                    </span>
                    <span
                      className={`badge ${
                        detailModal.course.status
                          ? "badge-open"
                          : "badge-closed"
                      }`}
                    >
                      {detailModal.course.status ? "Đang mở lớp" : "Đã đóng"}
                    </span>
                  </div>
                  <h4>{detailModal.course.courseName}</h4>
                  <p className="modal-desc">{detailModal.course.description}</p>
                  <dl className="detail-list">
                    <div>
                      <dt>Thời lượng</dt>
                      <dd>{detailModal.course.duration} giờ</dd>
                    </div>
                    <div>
                      <dt>Học phí</dt>
                      <dd className="tuition">
                        {formatCurrency(detailModal.course.tuition)}
                      </dd>
                    </div>
                    <div>
                      <dt>Trạng thái</dt>
                      <dd>
                        {detailModal.course.status ? "Đang mở lớp" : "Đã đóng"}
                      </dd>
                    </div>
                  </dl>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
