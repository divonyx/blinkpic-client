import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../ui/DataTable";
import Pagination from "../../ui/Pagination";
import studioService from "../../redux/services/adminServices/studioService";
import planServices from "../../redux/services/adminServices/planServices";
import {
  Building2, CheckCircle, Clock3, Eye, PauseCircle,
  PlayCircle, Search, Filter, Plus, Edit,
} from "lucide-react";
import Modal from "../../ui/Modal";

const Studios = () => {
  const [studios, setStudios] = useState([]);
  const [stats, setStats] = useState({});
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addErrors, setAddErrors] = useState({});
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editStudioId, setEditStudioId] = useState(null);
  const [plans, setPlans] = useState([]);
  const [newStudioData, setNewStudioData] = useState({
    studioName: "",
    ownerName: "",
    email: "",
    phone: "",
    plan: "",
    status: "active",
    password: "",
    address: "",
  });

  const [editStudioData, setEditStudioData] = useState({
    studioName: "",
    ownerName: "",
    email: "",
    phone: "",
    plan: "",
    password: "",
    address: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchStudios = async () => {
    setLoading(true);
    try {
      let apiStatus = "";
      if (statusFilter === "Active") apiStatus = "active";
      if (statusFilter === "Pending") apiStatus = "pending";
      if (statusFilter === "Suspended") apiStatus = "rejected";

      const res = await studioService.getAllStudios({
        page: currentPage,
        limit: itemsPerPage,
        search,
        status: apiStatus
      });
      setStudios(res.data);
      setStats(res.stats);
      setPagination(res.pagination);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to fetch studios");
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await planServices.getAllPlans();
      const plansList = res.data || [];
      setPlans(plansList);
      if (plansList.length > 0) {
        setNewStudioData(prev => ({ ...prev, plan: prev.plan || plansList[0]._id }));
      }
    } catch (error) {
      console.error("Failed to fetch plans", error);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  useEffect(() => {
    fetchStudios();
  }, [currentPage, search, statusFilter]);

  const handleToggleStatus = async (studioId, targetStatus) => {
    let apiStatus = "active";
    if (targetStatus === "Suspended") apiStatus = "rejected";
    if (targetStatus === "Pending") apiStatus = "pending";

    try {
      await studioService.updateStudioStatus(studioId, apiStatus);
      showToast(`Studio status changed successfully!`);
      setStudios(prev => prev.map(s => s._id === studioId ? { ...s, status: apiStatus } : s));
    } catch (err) {
      showToast(`Error: ${err.response?.data?.message || err.message}`);
    }
  };

  const validateAddStudio = () => {
    const errs = {};
    if (!newStudioData.studioName.trim()) errs.studioName = "Studio name is required";
    if (!newStudioData.email.trim()) errs.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newStudioData.email)) errs.email = "Enter a valid email address";
    if (!newStudioData.password.trim()) errs.password = "Password is required";
    else if (newStudioData.password.length < 6) errs.password = "Password must be at least 6 characters";
    return errs;
  };

  const handleAddStudio = async (e) => {
    e.preventDefault();
    const errs = validateAddStudio();
    if (Object.keys(errs).length > 0) {
      setAddErrors(errs);
      return;
    }
    setAddErrors({});

    const payload = {
      studioName: newStudioData.studioName,
      fullName: newStudioData.ownerName,
      email: newStudioData.email,
      phoneNumber: newStudioData.phone,
      password: newStudioData.password,
      address: newStudioData.address,
    };

    try {
      await studioService.addStudio(payload);
      setIsAddModalOpen(false);
      setNewStudioData({
        studioName: "",
        ownerName: "",
        email: "",
        phone: "",
        plan: plans[0]?._id || "",
        status: "active",
        password: "",
        address: "",
      });
      showToast("Studio added successfully!");
      fetchStudios();
    } catch (err) {
      showToast(`Error: ${err.response?.data?.message || err.message}`);
    }
  };

  const openEditModal = (studio) => {
    setEditStudioId(studio._id);
    setEditStudioData({
      studioName: studio.studioName || "",
      ownerName: studio.fullName || "",
      email: studio.email || "",
      phone: studio.phoneNumber || "",
      plan: (studio.subscriptionPlan && typeof studio.subscriptionPlan === "object" ? studio.subscriptionPlan._id : studio.subscriptionPlan) || "",
      password: "",
      address: studio.address || "",
    });
    setIsEditModalOpen(true);
  };

  const handleEditStudio = async (e) => {
    e.preventDefault();
    if (!editStudioData.studioName.trim() || !editStudioData.email.trim()) return;

    const payload = {
      studioName: editStudioData.studioName,
      fullName: editStudioData.ownerName,
      email: editStudioData.email,
      phoneNumber: editStudioData.phone,
      subscriptionPlan: editStudioData.plan,
      address: editStudioData.address,
    };

    if (editStudioData.password) {
      payload.password = editStudioData.password;
    }

    try {
      await studioService.editStudio(editStudioId, payload);
      setIsEditModalOpen(false);
      showToast("Studio updated successfully!");
      fetchStudios();
    } catch (err) {
      showToast(`Error: ${err.response?.data?.message || err.message}`);
    }
  };

  const columns = [
    {
      header: "Studio Name",
      accessor: "name",
      cellClassName: "font-semibold text-slate-900",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.studioName || row.fullName}</p>
          <span className="text-xs text-slate-500">{row.email}</span>
          <span className="text-xs text-slate-400 block mt-0.5">Joined: {new Date(row.createdAt).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      header: "Owner",
      accessor: "owner",
      render: (row) => (
        <div>
          <p className="text-sm text-slate-800">{row.fullName}</p>
          <span className="text-xs text-slate-700 font-mono">{row.phoneNumber || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: "Subscription Plan",
      accessor: "plan",
      render: (row) => {
        const planRaw = row.subscriptionPlan;
        const plan = planRaw && typeof planRaw === "object" ? (planRaw.planName || "None") : (planRaw || "None");
        return (
          <span className="text-sm text-slate-800">
            {plan}
          </span>
        );
      },
    },
    {
      header: "Usage & Events",
      accessor: "storageUsed",
      render: (row) => (
        <div>
          <span className="text-sm font-semibold text-slate-700 block">Events: {row.totalEvents}</span>
          <span className="text-xs text-slate-400">Photos: {row.totalPhotos}</span>
        </div>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => {
        let displayStatus = "Active";
        let colorClass = "bg-green-50 text-green-700 border-green-200";
        if (row.status === "pending") {
          displayStatus = "Pending";
          colorClass = "bg-amber-50 text-amber-700 border-amber-200";
        }
        if (row.status === "rejected") {
          displayStatus = "Suspended";
          colorClass = "bg-red-50 text-red-700 border-red-200";
        }

        return (
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${colorClass}`}>
            {displayStatus}
          </span>
        );
      },
    },
    {
      header: "Actions",
      accessor: "actions",
      align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          {row.status === "active" ? (
            <button
              onClick={() => handleToggleStatus(row._id, "Suspended")}
              className="p-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 transition cursor-pointer"
              title="Suspend Studio"
            >
              <PauseCircle size={15} />
            </button>
          ) : row.status === "rejected" ? (
            <button
              onClick={() => handleToggleStatus(row._id, "Active")}
              className="p-1.5 rounded-lg border border-emerald-100 text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
              title="Activate Studio"
            >
              <PlayCircle size={15} />
            </button>
          ) : null}

          <button
            onClick={() => openEditModal(row)}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Edit Studio"
          >
            <Edit size={15} />
          </button>

          <Link
            to={`/admin/studios/${row._id}`}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
            title="View Details"
          >
            <Eye size={15} />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 mx-auto space-y-8 animate-fadeIn">
      {toast && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
          <CheckCircle className="text-emerald-400" size={20} />
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">Studios</h2>
        <p className="text-sm text-slate-500 mt-1">Manage platform studios</p>
      </div>

      {/* KPI stats overview cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-bl-3xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Studios</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.totalStudios || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                <Building2 className="text-indigo-600 w-5 h-5" />
              </div>
            </div>

          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-bl-3xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Studios</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.activeStudios || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <CheckCircle className="text-emerald-600 w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-bl-3xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Approval</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.pendingApproval || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                <Clock3 className="text-amber-600 w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-rose-500/5 rounded-bl-3xl group-hover:bg-rose-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Suspended Accounts</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.suspendedAccounts || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0">
                <Building2 className="text-rose-600 w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Studio breakdown Table list */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Studio Management</h2>
              <p className="text-xs text-slate-500 mt-1">{pagination.total || 0} studio(s) total</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Search studio or owner..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>

              <div className="relative w-full sm:w-44">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-8 py-2.5 text-sm font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition"
                >
                  <option style={{ cursor: "pointer" }} value="All">All Statuses</option>
                  <option style={{ cursor: "pointer" }} value="Active">Active</option>
                  <option style={{ cursor: "pointer" }} value="Pending">Pending</option>
                  <option style={{ cursor: "pointer" }} value="Suspended">Suspended</option>
                </select>
                <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition shadow-sm w-full sm:w-auto cursor-pointer"
              >
                <Plus size={16} />
                <span>Add Studio</span>
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={studios}
            emptyStateMessage={
              <div className="py-12 text-center flex flex-col items-center justify-center">
                <span className="p-3 rounded-full bg-slate-100 text-slate-400 mb-3">
                  <Search size={24} />
                </span>
                <p className="font-semibold text-slate-900">No studios found</p>
              </div>
            }
          />
        )}

        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          onPageChange={(page) => setCurrentPage(page)}
          itemName="studios"
          currentCount={studios.length}
          totalCount={pagination.total}
        />
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setAddErrors({});
        }}
        title={
          <span className="flex items-center gap-2">
            <Building2 size={20} className="text-indigo-600" />
            Add New Studio
          </span>
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAddStudio} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Studio Name *</label>
            <input
              type="text"
              value={newStudioData.studioName}
              onChange={(e) => {
                setNewStudioData({
                  ...newStudioData,
                  studioName: e.target.value
                });
                setAddErrors((prev) => ({ ...prev, studioName: "" }));
              }}
              placeholder="Enter studio name"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800 transition ${addErrors.studioName ? "border-red-400 bg-red-50 focus:border-red-400" : "border-slate-200"
                }`}
            />
            {addErrors.studioName && <p className="text-xs text-red-500 flex items-center gap-1">{addErrors.studioName}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Owner Name</label>
            <input
              type="text"
              value={newStudioData.ownerName}
              onChange={(e) => setNewStudioData({
                ...newStudioData,
                ownerName: e.target.value
              })}
              placeholder="Enter owner name"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Email *</label>
              <input
                type="text"
                value={newStudioData.email}
                onChange={(e) => {
                  setNewStudioData({
                    ...newStudioData,
                    email: e.target.value
                  });
                  setAddErrors((prev) => ({
                    ...prev,
                    email: ""
                  }));
                }}
                placeholder="name@studio.com"
                className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800 transition ${addErrors.email ? "border-red-400 bg-red-50 focus:border-red-400" : "border-slate-200"
                  }`}
              />
              {addErrors.email && <p className="text-xs text-red-500 flex items-center gap-1">{addErrors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Phone</label>
              <input
                type="text"
                value={newStudioData.phone}
                onChange={(e) => setNewStudioData({
                  ...newStudioData,
                  phone: e.target.value
                })}
                placeholder="+1 234 567 890"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Address</label>
            <input
              type="text"
              value={newStudioData.address}
              onChange={(e) => setNewStudioData({
                ...newStudioData,
                address: e.target.value
              })}
              placeholder="Enter studio address"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Password *</label>
            <input
              type="password"
              value={newStudioData.password}
              onChange={(e) => {
                setNewStudioData({
                  ...newStudioData,
                  password: e.target.value
                });
                setAddErrors((prev) => ({
                  ...prev,
                  password: ""
                }));
              }}
              placeholder="Min. 6 characters"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800 transition ${addErrors.password ? "border-red-400 bg-red-50 focus:border-red-400" : "border-slate-200"
                }`}
            />
            {addErrors.password && <p className="text-xs text-red-500 flex items-center gap-1">{addErrors.password}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm transition mt-2 cursor-pointer"
          >
            Add Studio
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={
          <span className="flex items-center gap-2">
            <Edit size={20} className="text-indigo-600" />
            Edit Studio
          </span>
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleEditStudio} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Studio Name *</label>
            <input
              type="text"
              value={editStudioData.studioName}
              onChange={(e) => setEditStudioData({
                ...editStudioData,
                studioName: e.target.value
              })}
              placeholder="Enter studio name"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Owner Name</label>
            <input
              type="text"
              value={editStudioData.ownerName}
              onChange={(e) => setEditStudioData({
                ...editStudioData,
                ownerName: e.target.value
              })}
              placeholder="Enter owner name"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Email *</label>
              <input
                type="email"
                value={editStudioData.email}
                onChange={(e) => setEditStudioData({
                  ...editStudioData,
                  email: e.target.value
                })}
                placeholder="name@studio.com"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Phone</label>
              <input
                type="text"
                value={editStudioData.phone}
                onChange={(e) => setEditStudioData({
                  ...editStudioData,
                  phone: e.target.value
                })}
                placeholder="+1 234 567 890"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Address</label>
            <input
              type="text"
              value={editStudioData.address}
              onChange={(e) => setEditStudioData({
                ...editStudioData,
                address: e.target.value
              })}
              placeholder="Enter studio address"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Subscription Plan</label>
              <select
                value={editStudioData.plan}
                onChange={(e) => setEditStudioData({
                  ...editStudioData,
                  plan: e.target.value
                })}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none bg-white focus:border-indigo-500 text-slate-800"
              >
                {plans.map(p => (
                  <option key={p._id} value={p._id}>{p.planName}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Reset Password (Optional)</label>
              <input
                type="password"
                value={editStudioData.password}
                onChange={(e) => setEditStudioData({
                  ...editStudioData,
                  password: e.target.value
                })}
                placeholder="Leave blank to keep current"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white text-slate-800"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm transition mt-2 cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Studios;