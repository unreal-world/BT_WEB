import React, { useEffect, useState } from "react";
import {
  checkHealth,
  getApiBaseUrl,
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
  const [health, setHealth] = useState({ loading: true, ok: false, data: null });
  const [center, setCenter] = useState(null);
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [courseMessage, setCourseMessage] = useState("");
  const [lastEndpoint, setLastEndpoint] = useState("");

  const [lookupId, setLookupId] = useState("");
  const [detailModal, setDetailModal] = useState({
    open: false,
    loading: false,
    course: null,
    error: "",
    endpoint: "",
  });

  const loadHealthAndCenter = async () => {
    setHealth((prev) => ({ ...prev, loading: true }));
    try {
      const [healthRes, centerRes] = await Promise.all([
        checkHealth(),
        getCenterInfo(),
      ]);
      setHealth({ loading: false, ok: healthRes.ok, data: healthRes.payload });
      if (centerRes.ok && centerRes.payload?.data) {
        setCenter(centerRes.payload.data);
      }
    } catch {
      setHealth({
        loading: false,
        ok: false,
        data: { message: "Không thể kết nối đến Backend Server" },
      });
    }
  };

  const loadCourses = async (nextFilter = filter) => {
    setLoadingCourses(true);
    setCourseMessage("");
    setActiveSearch("");
    try {
      const res = await getCourses(nextFilter);
      setLastEndpoint(res.url);
      if (res.ok) {
        setCourses(res.payload.data || []);
      } else {
        setCourses([]);
        setCourseMessage(res.payload.message || "Không thể tải danh sách khóa học.");
      }
    } catch {
      setCourses([]);
      setCourseMessage(
        `Không thể kết nối đến API (${getApiBaseUrl()}). Hãy chắc chắn server backend đang chạy.`
      );
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    loadHealthAndCenter();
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
      setLastEndpoint(res.url);
      if (res.ok) {
        setCourses(res.payload.data || []);
      } else {
        setCourses([]);
        setCourseMessage(
          res.payload.message || `Không tìm thấy khóa học phù hợp với "${trimmed}".`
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
      endpoint: "",
    });
    try {
      const res = await getCourseById(id);
      if (res.ok && res.payload?.data) {
        setDetailModal({
          open: true,
          loading: false,
          course: res.payload.data,
          error: "",
          endpoint: res.url,
        });
      } else {
        setDetailModal({
          open: true,
          loading: false,
          course: null,
          error: res.payload?.message || "Không tìm thấy khóa học.",
          endpoint: res.url,
        });
      }
    } catch {
      setDetailModal({
        open: true,
        loading: false,
        course: null,
        error: "Không thể kết nối đến máy chủ để xem chi tiết khóa học.",
        endpoint: "",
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

          <div className="health-card">
            <div className="health-header">
              <span
                className={`status-dot ${
                  health.loading ? "pending" : health.ok ? "online" : "offline"
                }`}
              />
              <strong>
                {health.loading
                  ? "Đang kiểm tra Server..."
                  : health.ok
                    ? "Server đang hoạt động"
                    : "Server không phản hồi"}
              </strong>
            </div>
            <p className="health-detail">
              {health.data?.message || `API: ${getApiBaseUrl()}`}
            </p>
            <button
              type="button"
              className="btn btn-outline-light"
              onClick={loadHealthAndCenter}
            >
              Kiểm tra lại (/health)
            </button>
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
              Đang mở lớp (?status=true)
            </button>
            <button
              type="button"
              className={`tab ${filter === "closed" && !activeSearch ? "active" : ""}`}
              onClick={() => handleFilterChange("closed")}
            >
              Đã đóng (?status=false)
            </button>
          </div>

          {lastEndpoint && (
            <code className="endpoint-pill" title="API endpoint đang gọi">
              GET {lastEndpoint.replace(getApiBaseUrl(), "")}
            </code>
          )}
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

            {detailModal.endpoint && (
              <code className="endpoint-pill modal-endpoint">
                GET {detailModal.endpoint.replace(getApiBaseUrl(), "")}
              </code>
            )}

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
                        detailModal.course.status ? "badge-open" : "badge-closed"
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
                      <dt>Trạng thái (status)</dt>
                      <dd>{String(detailModal.course.status)}</dd>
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
