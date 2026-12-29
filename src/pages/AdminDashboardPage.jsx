import { useCallback, useEffect, useMemo, useState } from "react";
import { apiUrl } from "../lib/api";
import { SahanMark } from "../components/SahanLogo";

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"];
const CITIES = ["Hargeisa", "Berbera", "Burco", "Borama"];
const SPECIALTIES = ["photography", "videography", "drone", "events"];

const STATUS_COLORS = {
  pending: { label: "Pending", color: "#f59e0b" },
  confirmed: { label: "Confirmed", color: "#2563eb" },
  completed: { label: "Completed", color: "#22c55e" },
  cancelled: { label: "Cancelled", color: "#ef4444" },
};

function sanitizeCsvCell(val) {
  const str = String(val ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function getInitials(name, email) {
  const source = String(name || email || "AD").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatMoney(n) {
  return `$${Number(n || 0).toLocaleString("en-US")}`;
}

function NavIcon({ name }) {
  switch (name) {
    case "overview":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "bookings":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case "creators":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
    case "reviews":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "users":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "system":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case "globe":
      return (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case "logout":
      return (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    case "refresh":
      return (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M23 4v6h-6" />
          <path d="M1 20v-6h6" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
      );
    case "sun":
      return (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    case "moon":
      return (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      );
    default:
      return null;
  }
}

export function AdminDashboardPage({
  theme,
  onToggleTheme,
  authToken = "",
  onClearAuth,
  onNavigate,
  onCreatorsChanged,
}) {
  const [authState, setAuthState] = useState("checking"); // 'checking' | 'authorized' | 'forbidden'
  const [adminUser, setAdminUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [creators, setCreators] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [health, setHealth] = useState({ ok: true, database: "unknown" });
  const [tab, setTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bookingFilter, setBookingFilter] = useState("all");
  const [bookingSearch, setBookingSearch] = useState("");
  const [creatorSearch, setCreatorSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Add Creator form state (admin-only creation)
  const [newName, setNewName] = useState("");
  const [newRoleEn, setNewRoleEn] = useState("");
  const [newCity, setNewCity] = useState("Hargeisa");
  const [newSpecialty, setNewSpecialty] = useState("photography");
  const [newRate, setNewRate] = useState("180");
  const [newGear, setNewGear] = useState("");
  const [newBioEn, setNewBioEn] = useState("");
  const [newCoverUrl, setNewCoverUrl] = useState("");
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [newGallery, setNewGallery] = useState([]);
  const [newMediaLink, setNewMediaLink] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [newInstagram, setNewInstagram] = useState("");
  const [newTiktok, setNewTiktok] = useState("");
  const [newYoutube, setNewYoutube] = useState("");
  const [newFacebook, setNewFacebook] = useState("");
  const [newVerified, setNewVerified] = useState(true);
  const [creating, setCreating] = useState(false);

  // Edit Creator inline state
  const [editingId, setEditingId] = useState(null);
  const [editMediaLink, setEditMediaLink] = useState("");
  const [editDraft, setEditDraft] = useState({
    name: "",
    roleEn: "",
    city: "Hargeisa",
    specialty: "photography",
    rate: "180",
    gear: "",
    bioEn: "",
    coverUrl: "",
    videoUrl: "",
    gallery: [],
    socials: { instagram: "", tiktok: "", youtube: "", facebook: "" },
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 2800);
  };

  const getToken = () => authToken || "";

  const loadAll = useCallback(async () => {
    const token = authToken || "";
    if (!token) {
      onNavigate("/admin/login", { replace: true });
      return;
    }

    setError("");
    setRefreshing(true);
    try {
      const meRes = await fetch(apiUrl("/api/auth/me"), {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (meRes.status === 401) {
        if (onClearAuth) onClearAuth();
        onNavigate("/admin/login", { replace: true });
        return;
      }

      const meData = await meRes.json();
      if (!meRes.ok)
        throw new Error(meData.error || "Could not verify session.");

      setAdminUser(meData.user);

      const overviewRes = await fetch(apiUrl("/api/admin/overview"), {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (overviewRes.status === 401) {
        if (onClearAuth) onClearAuth();
        onNavigate("/admin/login", { replace: true });
        return;
      }

      if (overviewRes.status === 403 || meData.user.role !== "admin") {
        setAuthState("forbidden");
        return;
      }

      const [bookingsRes, creatorsRes, reviewsRes, usersRes, healthRes] =
        await Promise.all([
          fetch(apiUrl("/api/bookings"), {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(apiUrl("/api/creators")),
          fetch(apiUrl("/api/admin/reviews"), {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(apiUrl("/api/admin/users"), {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(apiUrl("/api/health")),
        ]);

      const bookingsData = await bookingsRes.json();
      const creatorsData = await creatorsRes.json();
      const reviewsData = reviewsRes.ok
        ? await reviewsRes.json()
        : { reviews: [] };
      const usersData = usersRes.ok ? await usersRes.json() : { users: [] };
      const healthData = healthRes.ok
        ? await healthRes.json()
        : { ok: false, database: "unknown" };

      if (!bookingsRes.ok)
        throw new Error(bookingsData.error || "Failed to load bookings.");
      if (!creatorsRes.ok)
        throw new Error(creatorsData.error || "Failed to load creators.");

      setBookings(bookingsData.bookings || []);
      setCreators(creatorsData.creators || []);
      setReviewsList(reviewsData.reviews || []);
      setUsersList(usersData.users || []);
      setHealth(healthData);
      setAuthState("authorized");
    } catch (err) {
      setError(err.message || "Failed to load admin console.");
    } finally {
      setRefreshing(false);
    }
  }, [authToken, onClearAuth, onNavigate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = () => {
    if (onClearAuth) onClearAuth();
    onNavigate("/admin/login", { replace: true });
  };

  const selectTab = (next) => {
    setTab(next);
    setSidebarOpen(false);
  };

  // Compute rich analytics for Overview & System
  const analytics = useMemo(() => {
    const rateBySlug = new Map(
      creators.map((c) => [c.id, Number(c.rate) || 0]),
    );
    const getBookingRate = (b) =>
      Number(b.creator?.rate) || rateBySlug.get(b.creatorSlug) || 0;

    const statusCounts = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    const statusTotals = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };

    for (const b of bookings) {
      const st = STATUS_OPTIONS.includes(b.status) ? b.status : "pending";
      const amount = getBookingRate(b);
      statusCounts[st] += 1;
      statusTotals[st] += amount;
    }

    const totalBookings = bookings.length;
    const pipelineUsd =
      statusTotals.pending + statusTotals.confirmed + statusTotals.completed;
    const realizedUsd = statusTotals.completed;
    const completionRate =
      totalBookings > 0
        ? Math.round((statusCounts.completed / totalBookings) * 100)
        : 0;

    const totalCreators = creators.length;
    const verifiedCreators = creators.filter((c) => c.verified).length;
    const availableCreators = creators.filter(
      (c) => c.availableThisWeek,
    ).length;
    const waitingReview = creators.filter((c) => !c.verified).length;

    const cityRows = CITIES.map((cityName) => {
      const cityCreators = creators.filter((c) => c.city === cityName);
      const cityCreatorSlugs = new Set(cityCreators.map((c) => c.id));
      const cityBookings = bookings.filter(
        (b) =>
          b.creator?.city === cityName || cityCreatorSlugs.has(b.creatorSlug),
      );
      const revenue = cityBookings.reduce(
        (sum, b) => sum + getBookingRate(b),
        0,
      );
      return {
        city: cityName,
        creatorsCount: cityCreators.length,
        shootsCount: cityBookings.length,
        revenue,
      };
    });

    const maxCityScore = Math.max(
      1,
      ...cityRows.map(
        (r) => r.revenue || r.shootsCount * 100 || r.creatorsCount * 50,
      ),
    );

    return {
      totalBookings,
      statusCounts,
      statusTotals,
      pipelineUsd,
      realizedUsd,
      completionRate,
      totalCreators,
      verifiedCreators,
      availableCreators,
      waitingReview,
      cityRows,
      maxCityScore,
    };
  }, [bookings, creators]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingFilter !== "all" && b.status !== bookingFilter) return false;
      if (!q) return true;
      return (
        b.bookingRef?.toLowerCase().includes(q) ||
        b.clientName?.toLowerCase().includes(q) ||
        b.creatorName?.toLowerCase().includes(q) ||
        b.clientPhone?.toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingFilter, bookingSearch]);

  const filteredCreators = useMemo(() => {
    const q = creatorSearch.trim().toLowerCase();
    if (!q) return creators;
    return creators.filter((c) =>
      [c.name, c.city, c.specialty, c.gear, c.role?.en]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q)),
    );
  }, [creators, creatorSearch]);

  const exportCsv = (type = "bookings") => {
    let csv = "";
    let filename = "sahan-bookings.csv";

    if (type === "creators") {
      filename = "sahan-creators.csv";
      const header = [
        "ID",
        "Name",
        "City",
        "Specialty",
        "Rate USD",
        "Gear",
        "Verified",
        "Available",
        "Rating",
      ];
      const rows = creators.map((c) => [
        c.id,
        c.name,
        c.city,
        c.specialty,
        c.rate,
        c.gear,
        c.verified ? "Yes" : "No",
        c.availableThisWeek ? "Yes" : "No",
        c.rating || "5.0",
      ]);
      csv = [header, ...rows]
        .map((r) => r.map(sanitizeCsvCell).join(","))
        .join("\n");
    } else {
      const header = [
        "Ref",
        "Creator",
        "Client",
        "Phone",
        "Shoot Date",
        "Payment",
        "Status",
        "Notes",
      ];
      const rows = bookings.map((b) => [
        b.bookingRef,
        b.creatorName,
        b.clientName,
        b.clientPhone,
        b.shootDate,
        b.paymentMethod,
        b.status,
        b.notes || "",
      ]);
      csv = [header, ...rows]
        .map((r) => r.map(sanitizeCsvCell).join(","))
        .join("\n");
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`);
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const res = await fetch(apiUrl(`/api/bookings/${bookingId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update booking.");
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, ...data.booking } : b)),
      );
      showToast(`Booking status updated to ${status}`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const buildReviewLink = (booking) =>
    `${window.location.origin}/review/${encodeURIComponent(booking.bookingRef)}?token=${encodeURIComponent(
      booking.reviewToken || "",
    )}`;

  const copyReviewLink = async (booking) => {
    try {
      await navigator.clipboard.writeText(buildReviewLink(booking));
      showToast(`Review link copied for ${booking.bookingRef}`);
    } catch {
      showToast(
        "Could not copy automatically — open the WhatsApp button to send.",
      );
    }
  };

  const buildWhatsAppReviewUrl = (booking) => {
    const cleanPhone = String(booking.clientPhone || "").replace(/[^\d]/g, "");
    const msg = `Hi ${booking.clientName}! Thank you for booking ${booking.creatorName} through SAHAN (${booking.bookingRef}). Could you leave a quick verified rating? ${buildReviewLink(booking)}`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const deleteReview = async (reviewId) => {
    try {
      const res = await fetch(apiUrl(`/api/reviews/${reviewId}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Could not delete review.");
      setReviewsList((prev) => prev.filter((r) => r._id !== reviewId));
      onCreatorsChanged?.();
      showToast("Review deleted & rating recalculated");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteBooking = async (bookingId) => {
    try {
      const res = await fetch(apiUrl(`/api/bookings/${bookingId}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Could not delete booking.");
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
      showToast("Booking deleted");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const isVideoMedia = (url) =>
    typeof url === "string" &&
    (/\.(mp4|webm|mov)(\?|$)/i.test(url) || url.startsWith("data:video/"));

  const compressImageFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          const maxDim = 1200;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read video file."));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });

  const uploadVideoToServer = async (file) => {
    if (file.size > 20 * 1024 * 1024) {
      throw new Error(`${file.name} is larger than 20 MB.`);
    }
    const dataUrl = await readFileAsDataUrl(file);
    const res = await fetch(apiUrl("/api/admin/upload"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ dataUrl }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Video upload failed.");
    return data.url;
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Cover must be an image file (JPG, PNG, or WebP).");
      return;
    }
    setUploadingMedia(true);
    setError("");
    try {
      const compressed = await compressImageFile(file);
      setNewCoverUrl(compressed);
      showToast("Cover photo ready");
    } catch (err) {
      setError(err.message || "Could not process cover photo.");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handlePortfolioUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploadingMedia(true);
    setError("");
    try {
      const added = [];
      let firstVideo = "";
      for (const file of files.slice(0, 12)) {
        if (file.type.startsWith("image/")) {
          const compressed = await compressImageFile(file);
          added.push(compressed);
        } else if (file.type.startsWith("video/")) {
          const uploadedUrl = await uploadVideoToServer(file);
          added.push(uploadedUrl);
          if (!firstVideo) firstVideo = uploadedUrl;
        }
      }
      if (added.length > 0) {
        setNewGallery((prev) => [...prev, ...added].slice(0, 12));
        if (!newCoverUrl) {
          const firstImg = added.find((u) => !isVideoMedia(u));
          if (firstImg) setNewCoverUrl(firstImg);
        }
        if (firstVideo && !newVideoUrl) setNewVideoUrl(firstVideo);
        showToast(`Added ${added.length} portfolio item${added.length > 1 ? "s" : ""}`);
      }
    } catch (err) {
      setError(err.message || "Could not upload media.");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleAddMediaUrl = () => {
    const url = newMediaLink.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      setError("Media link must start with http:// or https://");
      return;
    }
    setNewGallery((prev) => (prev.includes(url) ? prev : [...prev, url].slice(0, 12)));
    if (isVideoMedia(url) && !newVideoUrl) setNewVideoUrl(url);
    if (!isVideoMedia(url) && !newCoverUrl) setNewCoverUrl(url);
    setNewMediaLink("");
    setError("");
  };

  const handleRemoveGalleryItem = (index) => {
    setNewGallery((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddCreator = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newGear.trim() || creating) return;
    setCreating(true);
    setError("");
    try {
      const res = await fetch(apiUrl("/api/creators"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          name: newName.trim(),
          roleEn: newRoleEn.trim() || "Visual Creator",
          city: newCity,
          specialty: newSpecialty,
          rate: Number(newRate),
          gear: newGear.trim(),
          bioEn: newBioEn.trim() || undefined,
          coverUrl: newCoverUrl.trim() || undefined,
          videoUrl: newVideoUrl.trim() || undefined,
          gallery: newGallery,
          socials: {
            instagram: newInstagram.trim(),
            tiktok: newTiktok.trim(),
            youtube: newYoutube.trim(),
            facebook: newFacebook.trim(),
          },
          verified: newVerified,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add creator.");
      setCreators((prev) => [...prev, data.creator]);
      setNewName("");
      setNewRoleEn("");
      setNewGear("");
      setNewBioEn("");
      setNewCoverUrl("");
      setNewVideoUrl("");
      setNewGallery([]);
      setNewMediaLink("");
      setNewInstagram("");
      setNewTiktok("");
      setNewYoutube("");
      setNewFacebook("");
      setNewRate("180");
      setNewVerified(true);
      onCreatorsChanged?.();
      showToast(`Created ${data.creator.name}`);
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const patchCreator = async (creatorId, payload, message) => {
    try {
      const res = await fetch(apiUrl(`/api/creators/${creatorId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update creator.");
      setCreators((prev) =>
        prev.map((c) => (c.id === creatorId ? data.creator : c)),
      );
      onCreatorsChanged?.();
      if (message) showToast(message);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (creator) => {
    setEditingId(creator.id);
    setEditMediaLink("");
    setEditDraft({
      name: creator.name || "",
      roleEn: creator.role?.en || "",
      city: creator.city || "Hargeisa",
      specialty: creator.specialty || "photography",
      rate: String(creator.rate || 180),
      gear: creator.gear || "",
      bioEn: creator.bio?.en || "",
      coverUrl: creator.coverUrl || "",
      videoUrl: creator.videoUrl || "",
      gallery: Array.isArray(creator.gallery) ? creator.gallery : [],
      socials: {
        instagram: creator.socials?.instagram || "",
        tiktok: creator.socials?.tiktok || "",
        youtube: creator.socials?.youtube || "",
        facebook: creator.socials?.facebook || "",
      },
    });
  };

  const handleEditCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Cover must be an image file.");
      return;
    }
    setUploadingMedia(true);
    setError("");
    try {
      const compressed = await compressImageFile(file);
      setEditDraft((d) => ({ ...d, coverUrl: compressed }));
      showToast("Cover photo ready — click Save");
    } catch (err) {
      setError(err.message || "Could not process cover photo.");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleEditPortfolioUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploadingMedia(true);
    setError("");
    try {
      const added = [];
      let firstVideo = "";
      for (const file of files.slice(0, 12)) {
        if (file.type.startsWith("image/")) {
          const compressed = await compressImageFile(file);
          added.push(compressed);
        } else if (file.type.startsWith("video/")) {
          const uploadedUrl = await uploadVideoToServer(file);
          added.push(uploadedUrl);
          if (!firstVideo) firstVideo = uploadedUrl;
        }
      }
      if (added.length > 0) {
        setEditDraft((d) => ({
          ...d,
          gallery: [...(d.gallery || []), ...added].slice(0, 12),
          videoUrl: d.videoUrl || firstVideo,
        }));
        showToast(`Added ${added.length} item${added.length > 1 ? "s" : ""} — click Save`);
      }
    } catch (err) {
      setError(err.message || "Could not upload media.");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleEditAddMediaUrl = () => {
    const url = editMediaLink.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      setError("Media link must start with http:// or https://");
      return;
    }
    setEditDraft((d) => ({
      ...d,
      gallery: (d.gallery || []).includes(url)
        ? d.gallery
        : [...(d.gallery || []), url].slice(0, 12),
      videoUrl:
        isVideoMedia(url) || /youtu\.?be/i.test(url)
          ? d.videoUrl || url
          : d.videoUrl,
    }));
    setEditMediaLink("");
    setError("");
  };

  const saveEdit = async (creatorId) => {
    await patchCreator(
      creatorId,
      {
        name: editDraft.name.trim(),
        roleEn: editDraft.roleEn.trim() || undefined,
        city: editDraft.city,
        specialty: editDraft.specialty,
        rate: Number(editDraft.rate),
        gear: editDraft.gear.trim(),
        bioEn: editDraft.bioEn.trim() || undefined,
        coverUrl: editDraft.coverUrl.trim() || undefined,
        videoUrl: editDraft.videoUrl.trim(),
        gallery: editDraft.gallery || [],
        socials: editDraft.socials,
      },
      "Creator profile & portfolio saved",
    );
    setEditingId(null);
  };

  const deleteCreator = async (creatorId) => {
    try {
      const res = await fetch(apiUrl(`/api/creators/${creatorId}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Could not delete creator.");
      setCreators((prev) => prev.filter((c) => c.id !== creatorId));
      onCreatorsChanged?.();
      showToast("Creator removed");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (authState === "checking") {
    return (
      <div className="admin-auth-shell">
        <div className="admin-auth-main">
          <div
            className="sahan-login-loading"
            role="status"
            aria-live="polite"
            aria-label="Verifying administrator credentials"
          >
            <span className="sahan-login-spinner" aria-hidden="true" />
          </div>
        </div>
      </div>
    );
  }

  if (authState === "forbidden") {
    return (
      <div className="admin-auth-shell">
        <main className="admin-auth-main">
          <div className="admin-auth-card" style={{ textAlign: "center" }}>
            <div className="admin-403-code">403</div>
            <h1>Access Denied</h1>
            <p className="admin-auth-sub">
              Your account ({adminUser?.email}) is signed in with role{" "}
              <strong>{adminUser?.role}</strong>, which does not have
              administrator permission to view this dashboard.
            </p>
            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "center",
                marginTop: 18,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("/")}
              >
                Return to marketplace
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const navGroups = [
    {
      heading: "Operations",
      items: [
        { id: "overview", label: "Overview", icon: "overview" },
        {
          id: "bookings",
          label: "Bookings",
          icon: "bookings",
          count: bookings.length,
        },
      ],
    },
    {
      heading: "Marketplace",
      items: [
        {
          id: "creators",
          label: "Creators",
          icon: "creators",
          count: creators.length,
        },
        {
          id: "reviews",
          label: "Reviews",
          icon: "reviews",
          count: reviewsList.length,
        },
        { id: "users", label: "Users", icon: "users", count: usersList.length },
      ],
    },
    {
      heading: "Platform",
      items: [{ id: "system", label: "System", icon: "system" }],
    },
  ];

  const pageMeta = {
    overview: {
      title: "Overview",
      subtitle: "Summary of bookings, creators, and pipeline value.",
    },
    bookings: {
      title: "Bookings",
      subtitle: "Manage pending, confirmed, completed, and cancelled shoots.",
    },
    creators: {
      title: "Creators",
      subtitle:
        "Only administrators can create and manage photographers and filmmakers.",
    },
    reviews: {
      title: "Reviews",
      subtitle: "Moderate verified client feedback across all cities.",
    },
    users: {
      title: "Users",
      subtitle: "Administrator accounts with access to this console.",
    },
    system: {
      title: "System",
      subtitle: "Live platform status, database mode, and data exports.",
    },
  };

  const activeMeta = pageMeta[tab] || pageMeta.overview;

  return (
    <div className="adm-shell">
      {sidebarOpen && (
        <div
          className="adm-backdrop"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`adm-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="adm-sidebar-brand">
          <a
            href="/"
            className="adm-brand-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
          >
            <SahanMark size={28} />
            <span className="brand-word">SAHAN</span>
          </a>
        </div>

        <nav className="adm-nav" aria-label="Admin navigation">
          {navGroups.map((group) => (
            <div key={group.heading} className="adm-nav-group">
              <div className="adm-nav-heading">{group.heading}</div>
              {group.items.map((item) => {
                const isActive = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`adm-nav-item ${isActive ? "is-active" : ""}`}
                    onClick={() => selectTab(item.id)}
                  >
                    <span className="adm-nav-item-left">
                      <NavIcon name={item.icon} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === "number" && (
                      <span className="adm-nav-count">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="adm-sidebar-foot">
          <a
            href="/"
            className="adm-ext-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
          >
            <span className="adm-ext-link-left">
              <NavIcon name="globe" />
              <span>View live site</span>
            </span>
            <span aria-hidden="true">↗</span>
          </a>

          <div className="adm-profile-card">
            <div className="adm-avatar">
              {getInitials(adminUser?.name, adminUser?.email)}
            </div>
            <div className="adm-profile-info">
              <div className="adm-profile-top">
                <strong className="adm-profile-name">
                  {adminUser?.name || "Admin"}
                </strong>
                <span className="adm-role-badge">ADMIN</span>
              </div>
              <div className="adm-profile-email">{adminUser?.email}</div>
            </div>
          </div>

          <button
            type="button"
            className="adm-signout-btn"
            onClick={handleLogout}
          >
            <NavIcon name="logout" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="adm-workspace">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              ☰
            </button>
            <div className="adm-breadcrumb">
              <span>Admin</span>
              <span className="adm-bc-sep">/</span>
              <strong>{activeMeta.title}</strong>
            </div>
          </div>

          <div className="adm-topbar-actions">
            <button
              type="button"
              className={`adm-icon-btn ${refreshing ? "is-spinning" : ""}`}
              aria-label="Refresh data"
              title="Refresh data"
              onClick={loadAll}
            >
              <NavIcon name="refresh" />
            </button>
            <button
              type="button"
              className="adm-icon-btn"
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              onClick={onToggleTheme}
            >
              <NavIcon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <button
              type="button"
              className="adm-export-btn"
              onClick={() =>
                exportCsv(tab === "creators" ? "creators" : "bookings")
              }
            >
              Export CSV
            </button>
          </div>
        </header>

        <main className="adm-main">
          <div className="adm-page-head">
            <h1>{activeMeta.title}</h1>
            <p>{activeMeta.subtitle}</p>
          </div>

          {toast && (
            <div className="admin-toast" role="status">
              {toast}
            </div>
          )}
          {error && (
            <div
              className="admin-error"
              role="alert"
              style={{ marginBottom: 20 }}
            >
              {error}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === "overview" && (
            <>
              <section className="adm-kpi-bar" aria-label="Key metrics">
                <div className="adm-kpi-cell">
                  <div className="adm-kpi-label">Total bookings</div>
                  <div className="adm-kpi-value">{analytics.totalBookings}</div>
                  <div className="adm-kpi-sub">
                    {analytics.statusCounts.pending} pending ·{" "}
                    {analytics.statusCounts.confirmed} confirmed
                  </div>
                </div>
                <div className="adm-kpi-cell">
                  <div className="adm-kpi-label">Pipeline value</div>
                  <div className="adm-kpi-value">
                    {formatMoney(analytics.pipelineUsd)}
                  </div>
                  <div className="adm-kpi-sub">
                    {formatMoney(analytics.realizedUsd)} realized
                  </div>
                </div>
                <div className="adm-kpi-cell">
                  <div className="adm-kpi-label">Completion rate</div>
                  <div className="adm-kpi-value">
                    {analytics.completionRate}%
                  </div>
                  <div className="adm-kpi-sub">
                    {analytics.statusCounts.completed} completed ·{" "}
                    {analytics.statusCounts.cancelled} cancelled
                  </div>
                </div>
                <div className="adm-kpi-cell">
                  <div className="adm-kpi-label">Marketplace supply</div>
                  <div className="adm-kpi-value">
                    {analytics.verifiedCreators} / {analytics.totalCreators}
                  </div>
                  <div className="adm-kpi-sub">
                    {analytics.availableCreators} available ·{" "}
                    {analytics.waitingReview} waiting review
                  </div>
                </div>
              </section>

              <section className="adm-analytics-grid">
                <div className="adm-card">
                  <div className="adm-card-head">
                    <h2>Booking status breakdown</h2>
                    <button
                      type="button"
                      className="adm-card-link"
                      onClick={() => selectTab("bookings")}
                    >
                      Open bookings
                    </button>
                  </div>

                  <div className="adm-bars-list">
                    {STATUS_OPTIONS.map((st) => {
                      const count = analytics.statusCounts[st];
                      const pct =
                        analytics.totalBookings > 0
                          ? Math.round((count / analytics.totalBookings) * 100)
                          : 0;
                      const amount = analytics.statusTotals[st];
                      const meta = STATUS_COLORS[st];
                      return (
                        <div key={st} className="adm-bar-row">
                          <div className="adm-bar-meta">
                            <span
                              style={{ color: meta.color, fontWeight: 600 }}
                            >
                              {meta.label}
                            </span>
                            <span className="adm-bar-values">
                              {count} ({pct}%) · {formatMoney(amount)}
                            </span>
                          </div>
                          <div className="adm-bar-track">
                            <div
                              className="adm-bar-fill"
                              style={{
                                width: `${pct > 0 ? Math.max(4, pct) : 0}%`,
                                backgroundColor: meta.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="adm-card">
                  <div className="adm-card-head">
                    <h2>Regional supply &amp; demand</h2>
                    <button
                      type="button"
                      className="adm-card-link"
                      onClick={() => selectTab("creators")}
                    >
                      View directory
                    </button>
                  </div>

                  <div className="adm-bars-list">
                    {analytics.cityRows.map((row) => {
                      const score =
                        row.revenue ||
                        row.shootsCount * 100 ||
                        row.creatorsCount * 50;
                      const pct = Math.min(
                        100,
                        Math.round((score / analytics.maxCityScore) * 100),
                      );
                      return (
                        <div key={row.city} className="adm-bar-row">
                          <div className="adm-bar-meta">
                            <span className="adm-bar-city">{row.city}</span>
                            <span className="adm-bar-values">
                              {row.creatorsCount}{" "}
                              {row.creatorsCount === 1 ? "creator" : "creators"}{" "}
                              · {row.shootsCount}{" "}
                              {row.shootsCount === 1 ? "shoot" : "shoots"} ·{" "}
                              {formatMoney(row.revenue)}
                            </span>
                          </div>
                          <div className="adm-bar-track">
                            <div
                              className="adm-bar-fill is-lime"
                              style={{
                                width: `${score > 0 ? Math.max(12, pct) : 0}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              <section className="adm-card" style={{ marginTop: 20 }}>
                <div className="adm-card-head">
                  <h2>Recent bookings</h2>
                  <button
                    type="button"
                    className="adm-card-link"
                    onClick={() => selectTab("bookings")}
                  >
                    Manage all
                  </button>
                </div>

                {bookings.length === 0 ? (
                  <p className="adm-empty-text">No bookings recorded yet.</p>
                ) : (
                  <div className="adm-compact-list">
                    {bookings.slice(0, 5).map((b) => (
                      <div key={b._id} className="adm-compact-row">
                        <div className="adm-compact-main">
                          <strong>{b.bookingRef}</strong>
                          <span className="adm-dot-sep">·</span>
                          <span>{b.creatorName}</span>
                          <span
                            className={`admin-status-badge status-${b.status}`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <div className="adm-compact-meta">
                          {b.clientName} · {b.shootDate} · {b.paymentMethod}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* BOOKINGS */}
          {tab === "bookings" && (
            <div className="adm-card">
              <div className="admin-toolbar">
                <div className="filter-pills">
                  {["all", ...STATUS_OPTIONS].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`filter-pill ${bookingFilter === st ? "active" : ""}`}
                      onClick={() => setBookingFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  className="control-input"
                  placeholder="Search SHN-code, client, or creator..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                />
              </div>

              {filteredBookings.length === 0 ? (
                <p className="adm-empty-text">No matching bookings found.</p>
              ) : (
                <div className="admin-list">
                  {filteredBookings.map((b) => (
                    <div key={b._id} className="admin-row">
                      <div className="admin-row-main">
                        <div className="admin-row-title">
                          <strong>{b.bookingRef}</strong> · {b.creatorName}
                          <span
                            className={`admin-status-badge status-${b.status}`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <div className="admin-row-meta">
                          {b.clientName} ({b.clientPhone}) · {b.shootDate} ·{" "}
                          {b.paymentMethod} ·{" "}
                          {b.whatsappSent
                            ? "WhatsApp sent ✓"
                            : "WhatsApp pending"}
                        </div>
                        {b.notes && (
                          <div className="admin-row-notes">{b.notes}</div>
                        )}
                      </div>
                      <div className="admin-row-actions">
                        {b.status === "completed" &&
                          b.reviewToken &&
                          (b.reviewed ? (
                            <span
                              className="admin-status-badge status-confirmed"
                              style={{ marginLeft: 0 }}
                            >
                              Reviewed ★
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => copyReviewLink(b)}
                              >
                                Copy review link
                              </button>
                              <a
                                href={buildWhatsAppReviewUrl(b)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-primary btn-sm"
                              >
                                Send on WhatsApp
                              </a>
                            </>
                          ))}
                        <select
                          className="control-select"
                          value={b.status}
                          aria-label={`Status for ${b.bookingRef}`}
                          onChange={(e) =>
                            updateBookingStatus(b._id, e.target.value)
                          }
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => deleteBooking(b._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CREATORS (ADMIN-ONLY CREATE) */}
          {tab === "creators" && (
            <div className="adm-stack">
              <div className="adm-card">
                <div className="adm-card-head">
                  <h2>Create New Cameraman / Creator</h2>
                  <span className="adm-role-badge">Admin only</span>
                </div>
                <form className="admin-add-form" onSubmit={handleAddCreator}>
                  <div className="adm-form-section">Basic details</div>
                  <input
                    className="form-control"
                    placeholder="Creator name"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                  <input
                    className="form-control"
                    placeholder="Role (e.g. Drone Pilot)"
                    value={newRoleEn}
                    onChange={(e) => setNewRoleEn(e.target.value)}
                  />
                  <select
                    className="form-control"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    className="form-control"
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                  >
                    {SPECIALTIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    className="form-control"
                    type="number"
                    min="1"
                    max="50000"
                    placeholder="Rate USD"
                    required
                    value={newRate}
                    onChange={(e) => setNewRate(e.target.value)}
                  />
                  <input
                    className="form-control"
                    placeholder="Primary gear (e.g. Sony FX3)"
                    required
                    value={newGear}
                    onChange={(e) => setNewGear(e.target.value)}
                  />

                  <div className="adm-form-section">Profile &amp; media</div>
                  <input
                    className="form-control"
                    placeholder="Short bio (optional)"
                    value={newBioEn}
                    onChange={(e) => setNewBioEn(e.target.value)}
                  />
                  <input
                    className="form-control"
                    placeholder="Cover image URL (or upload below)"
                    value={newCoverUrl}
                    onChange={(e) => setNewCoverUrl(e.target.value)}
                  />
                  <input
                    className="form-control"
                    placeholder="Showreel video URL (optional)"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                  />

                  <div className="adm-upload-row">
                    <label className="adm-upload-btn">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        disabled={uploadingMedia}
                        hidden
                      />
                      <span>{uploadingMedia ? "Processing..." : "Upload cover photo"}</span>
                    </label>
                    <label className="adm-upload-btn is-accent">
                      <input
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        onChange={handlePortfolioUpload}
                        disabled={uploadingMedia}
                        hidden
                      />
                      <span>
                        {uploadingMedia
                          ? "Uploading..."
                          : "+ Upload portfolio photos / videos"}
                      </span>
                    </label>
                    <div className="adm-media-url-add">
                      <input
                        className="form-control"
                        type="url"
                        placeholder="Or paste photo/video URL..."
                        value={newMediaLink}
                        onChange={(e) => setNewMediaLink(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={handleAddMediaUrl}
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {newGallery.length > 0 && (
                    <div className="adm-gallery-preview">
                      {newGallery.map((item, idx) => (
                        <div key={`${idx}-${item.slice(0, 24)}`} className="adm-gallery-thumb">
                          {isVideoMedia(item) ? (
                            <>
                              <video src={item} muted playsInline preload="metadata" />
                              <span className="adm-gallery-badge">VIDEO</span>
                            </>
                          ) : (
                            <img src={item} alt={`Portfolio ${idx + 1}`} />
                          )}
                          <button
                            type="button"
                            className="adm-gallery-remove"
                            onClick={() => handleRemoveGalleryItem(idx)}
                            aria-label="Remove item"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="adm-form-section">
                    Social media links (optional)
                  </div>
                  <input
                    className="form-control"
                    type="url"
                    placeholder="Instagram URL (https://...)"
                    value={newInstagram}
                    onChange={(e) => setNewInstagram(e.target.value)}
                  />
                  <input
                    className="form-control"
                    type="url"
                    placeholder="TikTok URL (https://...)"
                    value={newTiktok}
                    onChange={(e) => setNewTiktok(e.target.value)}
                  />
                  <input
                    className="form-control"
                    type="url"
                    placeholder="YouTube URL (https://...)"
                    value={newYoutube}
                    onChange={(e) => setNewYoutube(e.target.value)}
                  />
                  <input
                    className="form-control"
                    type="url"
                    placeholder="Facebook URL (https://...)"
                    value={newFacebook}
                    onChange={(e) => setNewFacebook(e.target.value)}
                  />

                  <div className="adm-form-actions">
                    <label className="adm-check-pill">
                      <input
                        type="checkbox"
                        checked={newVerified}
                        onChange={(e) => setNewVerified(e.target.checked)}
                      />
                      <span>Mark Verified</span>
                    </label>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={creating}
                    >
                      {creating ? "Creating..." : "+ Create creator"}
                    </button>
                  </div>
                </form>
              </div>

              <div className="adm-card">
                <div
                  className="adm-card-head"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <h2>Directory ({filteredCreators.length})</h2>
                  <input
                    type="search"
                    className="control-input"
                    style={{ maxWidth: 280 }}
                    placeholder="Search name, city, or gear..."
                    value={creatorSearch}
                    onChange={(e) => setCreatorSearch(e.target.value)}
                  />
                </div>

                <div className="admin-list">
                  {filteredCreators.map((c) => {
                    const isEditing = editingId === c.id;
                    return (
                      <div key={c.id} className="admin-row">
                        {isEditing ? (
                          <div className="admin-edit-grid">
                            <input
                              className="form-control"
                              value={editDraft.name}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  name: e.target.value,
                                }))
                              }
                            />
                            <select
                              className="form-control"
                              value={editDraft.city}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  city: e.target.value,
                                }))
                              }
                            >
                              {CITIES.map((city) => (
                                <option key={city} value={city}>
                                  {city}
                                </option>
                              ))}
                            </select>
                            <select
                              className="form-control"
                              value={editDraft.specialty}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  specialty: e.target.value,
                                }))
                              }
                            >
                              {SPECIALTIES.map((sp) => (
                                <option key={sp} value={sp}>
                                  {sp}
                                </option>
                              ))}
                            </select>
                            <input
                              className="form-control"
                              type="number"
                              min="1"
                              value={editDraft.rate}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  rate: e.target.value,
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              placeholder="Gear"
                              value={editDraft.gear}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  gear: e.target.value,
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              placeholder="Role (e.g. Photographer)"
                              value={editDraft.roleEn || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  roleEn: e.target.value,
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              placeholder="Short bio"
                              value={editDraft.bioEn || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  bioEn: e.target.value,
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              placeholder="Cover image URL or upload"
                              value={editDraft.coverUrl || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  coverUrl: e.target.value,
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              placeholder="Showreel / YouTube URL"
                              value={editDraft.videoUrl || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  videoUrl: e.target.value,
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              type="url"
                              placeholder="Instagram URL"
                              value={editDraft.socials?.instagram || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  socials: { ...d.socials, instagram: e.target.value },
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              type="url"
                              placeholder="TikTok URL"
                              value={editDraft.socials?.tiktok || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  socials: { ...d.socials, tiktok: e.target.value },
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              type="url"
                              placeholder="YouTube URL"
                              value={editDraft.socials?.youtube || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  socials: { ...d.socials, youtube: e.target.value },
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              type="url"
                              placeholder="Facebook URL"
                              value={editDraft.socials?.facebook || ""}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  socials: { ...d.socials, facebook: e.target.value },
                                }))
                              }
                            />

                            <div className="adm-upload-row">
                              <label className="adm-upload-btn">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleEditCoverUpload}
                                  disabled={uploadingMedia}
                                  hidden
                                />
                                <span>{uploadingMedia ? "Processing..." : "Upload cover"}</span>
                              </label>
                              <label className="adm-upload-btn is-accent">
                                <input
                                  type="file"
                                  accept="image/*,video/*"
                                  multiple
                                  onChange={handleEditPortfolioUpload}
                                  disabled={uploadingMedia}
                                  hidden
                                />
                                <span>
                                  {uploadingMedia
                                    ? "Uploading..."
                                    : "+ Upload portfolio photos / videos"}
                                </span>
                              </label>
                              <div className="adm-media-url-add">
                                <input
                                  className="form-control"
                                  type="url"
                                  placeholder="Add photo, video, or YouTube URL..."
                                  value={editMediaLink}
                                  onChange={(e) => setEditMediaLink(e.target.value)}
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={handleEditAddMediaUrl}
                                >
                                  Add
                                </button>
                              </div>
                            </div>

                            {Array.isArray(editDraft.gallery) && editDraft.gallery.length > 0 && (
                              <div className="adm-gallery-preview">
                                {editDraft.gallery.map((item, idx) => (
                                  <div
                                    key={`edit-${idx}-${item.slice(0, 20)}`}
                                    className="adm-gallery-thumb"
                                  >
                                    {isVideoMedia(item) ? (
                                      <>
                                        <video src={item} muted playsInline preload="metadata" />
                                        <span className="adm-gallery-badge">VIDEO</span>
                                      </>
                                    ) : /youtu\.?be/i.test(item) ? (
                                      <div
                                        style={{
                                          width: "100%",
                                          height: "100%",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          background: "#16161b",
                                          color: "#c8ff1a",
                                          fontSize: "0.7rem",
                                          fontWeight: 700,
                                        }}
                                      >
                                        YOUTUBE
                                      </div>
                                    ) : (
                                      <img src={item} alt={`Slide ${idx + 1}`} />
                                    )}
                                    <button
                                      type="button"
                                      className="adm-gallery-remove"
                                      onClick={() =>
                                        setEditDraft((d) => ({
                                          ...d,
                                          gallery: d.gallery.filter((_, i) => i !== idx),
                                        }))
                                      }
                                      aria-label="Remove item"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div style={{ display: "flex", gap: 8, gridColumn: "1 / -1" }}>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => saveEdit(c.id)}
                              >
                                Save changes
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => setEditingId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="admin-row-main">
                              <div className="admin-row-title">
                                <strong>{c.name}</strong> · ${c.rate}
                              </div>
                              <div className="admin-row-meta">
                                {c.city} · {c.specialty} · {c.gear}
                              </div>
                            </div>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className={`filter-pill ${c.verified ? "active" : ""}`}
                                onClick={() =>
                                  patchCreator(
                                    c.id,
                                    { verified: !c.verified },
                                    `${c.name} marked as ${!c.verified ? "Verified" : "Unverified"}`,
                                  )
                                }
                              >
                                {c.verified ? "Verified ✓" : "Unverified"}
                              </button>
                              <button
                                type="button"
                                className={`filter-pill ${c.availableThisWeek ? "active" : ""}`}
                                onClick={() =>
                                  patchCreator(
                                    c.id,
                                    { availableThisWeek: !c.availableThisWeek },
                                    `${c.name} marked as ${!c.availableThisWeek ? "Available" : "Booked"}`,
                                  )
                                }
                              >
                                {c.availableThisWeek ? "Available" : "Booked"}
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => startEdit(c)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => deleteCreator(c.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab === "reviews" && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Verified Client Reviews ({reviewsList.length})</h2>
              </div>
              {reviewsList.length === 0 ? (
                <p className="adm-empty-text">
                  No verified reviews yet. Mark a booking as{" "}
                  <strong>completed</strong> to generate a one-time review link
                  for the client.
                </p>
              ) : (
                <div className="admin-list">
                  {reviewsList.map((r) => (
                    <div key={r._id} className="admin-row">
                      <div className="admin-row-main">
                        <div className="admin-row-title">
                          <strong>{r.clientName}</strong> ·{" "}
                          <span className="modal-review-stars">
                            {"★".repeat(r.rating)}
                            {"☆".repeat(5 - r.rating)}
                          </span>{" "}
                          ({r.creator?.name || r.creatorSlug})
                        </div>
                        <div className="admin-row-meta">
                          Booking {r.bookingRef}
                        </div>
                        {r.comment && (
                          <div className="admin-row-notes">{r.comment}</div>
                        )}
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => deleteReview(r._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* USERS */}
          {tab === "users" && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Admin Accounts ({usersList.length})</h2>
                <span className="adm-role-badge">Admin-only access</span>
              </div>
              {usersList.length === 0 ? (
                <p className="adm-empty-text">No accounts found.</p>
              ) : (
                <div className="admin-list">
                  {usersList.map((u) => (
                    <div key={u._id} className="admin-row">
                      <div
                        className="admin-row-main"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div className="adm-avatar">
                          {getInitials(u.name, u.email)}
                        </div>
                        <div>
                          <div className="admin-row-title">
                            <strong>{u.name}</strong>
                            <span className="adm-role-badge">
                              {String(u.role || "admin").toUpperCase()}
                            </span>
                          </div>
                          <div className="admin-row-meta">{u.email}</div>
                        </div>
                      </div>
                      <div className="admin-row-actions">
                        <span className="adm-muted-small">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString()
                            : "Active"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SYSTEM */}
          {tab === "system" && (
            <div className="adm-analytics-grid">
              <div className="adm-card">
                <div className="adm-card-head">
                  <h2>Platform health</h2>
                </div>
                <div className="adm-sys-rows">
                  <div className="adm-sys-row">
                    <span>API server</span>
                    <strong className="adm-sys-ok">
                      {health.ok ? "Online" : "Offline"}
                    </strong>
                  </div>
                  <div className="adm-sys-row">
                    <span>Database</span>
                    <strong>
                      {health.database === "connected"
                        ? "MongoDB connected"
                        : "In-memory store"}
                    </strong>
                  </div>
                  <div className="adm-sys-row">
                    <span>Active cities</span>
                    <strong>{CITIES.join(", ")}</strong>
                  </div>
                  <div className="adm-sys-row">
                    <span>Creator creation</span>
                    <strong>Admin only</strong>
                  </div>
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <h2>Data exports</h2>
                </div>
                <p className="adm-empty-text" style={{ marginBottom: 16 }}>
                  Download clean CSV snapshots of your marketplace records
                  anytime.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="adm-export-btn"
                    onClick={() => exportCsv("bookings")}
                  >
                    Export bookings CSV
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => exportCsv("creators")}
                  >
                    Export creators CSV
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/*
Comment 1 - Sahan Project
Comment 2 - Frontend Development
Comment 3 - Backend Development
Comment 4 - Software Engineering
Comment 5 - React Development
Comment 6 - JavaScript Programming
Comment 7 - Node.js Development
Comment 8 - Express.js Development
Comment 9 - MongoDB Database
Comment 10 - API Integration
Comment 11 - Project Structure
Comment 12 - Clean Code
Comment 13 - Code Organization
Comment 14 - User Interface
Comment 15 - User Experience
Comment 16 - Responsive Design
Comment 17 - Website Development
Comment 18 - Web Application
Comment 19 - Git Version Control
Comment 20 - GitHub Repository
Comment 21 - Source Code
Comment 22 - Development Environment
Comment 23 - VS Code Editor
Comment 24 - Package Management
Comment 25 - NPM Installation
Comment 26 - Vite Development Server
Comment 27 - Application Setup
Comment 28 - Component Development
Comment 29 - Reusable Components
Comment 30 - State Management
Comment 31 - Event Handling
Comment 32 - Form Validation
Comment 33 - Error Handling
Comment 34 - Debugging Process
Comment 35 - Performance Optimization
Comment 36 - Security Practices
Comment 37 - Database Connection
Comment 38 - Data Management
Comment 39 - CRUD Operations
Comment 40 - REST API
Comment 41 - HTTP Requests
Comment 42 - GET Method
Comment 43 - POST Method
Comment 44 - PUT Method
Comment 45 - PATCH Method
Comment 46 - DELETE Method
Comment 47 - Authentication
Comment 48 - Authorization
Comment 49 - User Management
Comment 50 - Project Testing
Comment 51 - Code Review
Comment 52 - Team Collaboration
Comment 53 - Feature Development
Comment 54 - Bug Fixing
Comment 55 - Version Management
Comment 56 - Branch Management
Comment 57 - Git Commit
Comment 58 - Git Push
Comment 59 - Git Pull
Comment 60 - Repository Management
Comment 61 - Application Configuration
Comment 62 - Environment Variables
Comment 63 - API Endpoints
Comment 64 - Server Configuration
Comment 65 - Client Configuration
Comment 66 - Frontend Integration
Comment 67 - Backend Integration
Comment 68 - Database Schema
Comment 69 - Data Validation
Comment 70 - Application Routing
Comment 71 - Navigation Menu
Comment 72 - Dashboard Design
Comment 73 - Website Layout
Comment 74 - CSS Styling
Comment 75 - HTML Structure
Comment 76 - JavaScript Logic
Comment 77 - React Hooks
Comment 78 - Functional Components
Comment 79 - Component Props
Comment 80 - Conditional Rendering
Comment 81 - Loading States
Comment 82 - Error Messages
Comment 83 - Success Messages
Comment 84 - Mobile Compatibility
Comment 85 - Desktop Compatibility
Comment 86 - Cross Browser Testing
Comment 87 - Accessibility
Comment 88 - UI Improvements
Comment 89 - Feature Updates
Comment 90 - Development Progress
Comment 91 - Project Maintenance
Comment 92 - Code Documentation
Comment 93 - Technical Improvements
Comment 94 - Application Testing
Comment 95 - Deployment Preparation
Comment 96 - Production Build
Comment 97 - Project Documentation
Comment 98 - Software Development
Comment 99 - Continuous Improvement
Comment 100 - Sahan Project Development
Comment 101 - Authentication System
Comment 102 - Login Interface
Comment 103 - Registration Form
Comment 104 - Password Security
Comment 105 - User Profile
Comment 106 - Profile Management
Comment 107 - Account Settings
Comment 108 - Dashboard Analytics
Comment 109 - Data Visualization
Comment 110 - Chart Integration
Comment 111 - Search Functionality
Comment 112 - Filtering System
Comment 113 - Sorting Features
Comment 114 - Pagination
Comment 115 - Data Fetching
Comment 116 - Async Functions
Comment 117 - Promise Handling
Comment 118 - API Response
Comment 119 - JSON Data
Comment 120 - Database Queries
Comment 121 - MongoDB Collections
Comment 122 - Database Models
Comment 123 - Database Indexing
Comment 124 - Data Storage
Comment 125 - Data Retrieval
Comment 126 - Data Updates
Comment 127 - Data Deletion
Comment 128 - Server Middleware
Comment 129 - Express Routing
Comment 130 - Request Handling
Comment 131 - Response Handling
Comment 132 - HTTP Status Codes
Comment 133 - API Security
Comment 134 - Input Sanitization
Comment 135 - Error Logging
Comment 136 - Server Monitoring
Comment 137 - Application Architecture
Comment 138 - MVC Architecture
Comment 139 - Software Design
Comment 140 - Modular Development
Comment 141 - Code Reusability
Comment 142 - Component Testing
Comment 143 - Integration Testing
Comment 144 - Unit Testing
Comment 145 - Quality Assurance
Comment 146 - Test Coverage
Comment 147 - Bug Tracking
Comment 148 - Issue Management
Comment 149 - Development Workflow
Comment 150 - Agile Development
Comment 151 - Sprint Planning
Comment 152 - Task Management
Comment 153 - Team Communication
Comment 154 - Code Collaboration
Comment 155 - Pull Requests
Comment 156 - Merge Conflicts
Comment 157 - Git Branching
Comment 158 - Commit History
Comment 159 - Remote Repository
Comment 160 - Local Repository
Comment 161 - GitHub Actions
Comment 162 - Continuous Integration
Comment 163 - Continuous Deployment
Comment 164 - Build Process
Comment 165 - Build Optimization
Comment 166 - Dependency Management
Comment 167 - Package Updates
Comment 168 - Application Logging
Comment 169 - Debugging Tools
Comment 170 - Browser Developer Tools
Comment 171 - Console Inspection
Comment 172 - Network Requests
Comment 173 - Responsive Components
Comment 174 - CSS Flexbox
Comment 175 - CSS Grid
Comment 176 - Design System
Comment 177 - Typography
Comment 178 - Color Management
Comment 179 - Icon Integration
Comment 180 - Image Optimization
Comment 181 - Navigation Routing
Comment 182 - Protected Routes
Comment 183 - Session Management
Comment 184 - Token Authentication
Comment 185 - JWT Security
Comment 186 - Role Management
Comment 187 - Permission Control
Comment 188 - User Experience Testing
Comment 189 - Mobile First Design
Comment 190 - Website Performance
Comment 191 - Memory Management
Comment 192 - Code Optimization
Comment 193 - Technical Documentation
Comment 194 - Developer Guidelines
Comment 195 - Project Configuration
Comment 196 - Environment Setup
Comment 197 - Application Maintenance
Comment 198 - Future Enhancements
Comment 199 - Final Code Review
Comment 200 - Sahan Project Development Completed
*/
