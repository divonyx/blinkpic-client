import { useState, useEffect, useMemo } from "react";
import DataTable from "../../ui/DataTable";
import Pagination from "../../ui/Pagination";
import DeactivatePlan from "./DeactivatePlan";
import CreatePlan from "./CreatePlan";
import planService from "../../redux/services/adminServices/planServices";
import studioService from "../../redux/services/adminServices/studioService";
import {
  CreditCard, Users, DollarSign, Clock3, Pencil, Power, Plus, LayoutGrid, PauseCircle, PlayCircle,
  Table2, Search, CheckCircle2, Zap, HardDrive, Image, Brain, UserCheck,
  Edit, Eye
} from "lucide-react";

const fmt = (val) => (val === "-1" || val === -1 || val === "Unlimited" ? "Unlimited" : val);
const PLAN_COLORS = [
  { color: "bg-sky-500" },
  { color: "bg-blue-500" },
  { color: "bg-indigo-500" },
  { color: "bg-purple-500" },
  { color: "bg-rose-500" },
];

const getPlanStyle = (index) => PLAN_COLORS[index % PLAN_COLORS.length];
const PLANS_PER_PAGE = 10;

const Plans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("table");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [deactivatingPlan, setDeactivatingPlan] = useState(null);
  const [toast, setToast] = useState("");
  const [stats, setStats] = useState({
    totalPlans: 0,
    activePlans: 0,
    activeSubscribers: 0,
    monthlyRevenue: 0,
    expiringThisMonth: 0,
  });

  const [calculatedStats, setCalculatedStats] = useState({
    monthlyRevenue: 0,
    subscriberCounts: {}
  });

  const fetchCalculatedStats = async () => {
    try {
      const res = await studioService.getAllStudios({ page: 1, limit: 1000 });
      const studiosList = res.data || [];

      let revenueSum = 0;
      const counts = {};

      studiosList.forEach(studio => {
        if (studio.status === "active" && studio.subscriptionPlan) {
          const planId = studio.subscriptionPlan._id;
          counts[planId] = (counts[planId] || 0) + 1;

          const price = parseFloat(studio.subscriptionPlan.price || 0);
          if (!isNaN(price)) {
            revenueSum += price;
          }
        }
      });

      setCalculatedStats({
        monthlyRevenue: revenueSum,
        subscriberCounts: counts
      });
    } catch (err) {
      console.error("Failed to calculate plan stats:", err);
    }
  };

  useEffect(() => {
    fetchCalculatedStats();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchPlans = async (searchTerm = "", pageNum = 1) => {
    try {
      setLoading(true);

      const res = await planService.getAllPlans({
        search: searchTerm,
        page: pageNum,
        limit: PLANS_PER_PAGE,
      });

      setPlans(res.data || []);
      setStats(res.stats || {});
      setTotalPages(res.pagination?.pages || 1);
      setTotalCount(res.pagination?.total || 0);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to load plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans(search, page);
  }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 1) {
        fetchPlans(search, 1);
      } else {
        setPage(1);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleSavePlan = async (formData) => {
    try {
      const payload = {
        planName: formData.name,
        price: formData.price,
        storageLimit: formData.storage,
        maxEvents: formData.events || "0",
        maxPhotos: formData.photos || "0",
        aiScanLimit: "Unlimited",
        teamMembers: formData.teamMembers || "0",
      };

      if (editingPlan) {
        await planService.editPlan(editingPlan._id, payload);
        showToast(`Plan "${formData.name}" updated successfully!`);
      } else {
        await planService.addPlan(payload);
        showToast(`Plan "${formData.name}" created successfully!`);
      }

      setIsFormOpen(false);
      setEditingPlan(null);
      fetchPlans(search, page);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to save plan");
    }
  };

  const openCreateForm = () => {
    setEditingPlan(null);
    setIsFormOpen(true);
  };

  const openEditForm = (plan) => {
    setEditingPlan(plan);
    setIsFormOpen(true);
  };

  const handleToggleStatus = async (planId, status) => {
    try {
      await planService.updatePlanStatus(planId, status);
      showToast(`Plan ${status === "Active" ? "reactivated" : "deactivated"}.`);
      setDeactivatingPlan(null);
      fetchPlans(search, page);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update status");
    }
  };

  const columns = [
    {
      header: "Plan",
      accessor: "planName",
      render: (plan, index) => {
        const style = getPlanStyle(index);
        return (
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl ${style.color} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
              {plan.planName?.[0]}
            </div>
            <div>
              <p className="font-bold text-slate-900">{plan.planName}</p>
              <p className="text-xs text-slate-500">{plan.price === "Custom" ? "Custom pricing" : `$${plan.price}/month`}</p>
            </div>
          </div>
        );
      },
    },
    {
      header: "Storage",
      accessor: "storageLimit",
      render: (plan) => (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
          <HardDrive size={13} className="text-slate-400" /> {plan.storageLimit}
        </span>
      ),
    },
    {
      header: "Events",
      accessor: "maxEvents",
      render: (p) => <span className="text-sm font-semibold text-slate-700">{fmt(p.maxEvents)}</span>
    },
    {
      header: "Photos",
      accessor: "maxPhotos",
      render: (p) => <span className="text-sm font-semibold text-slate-700">{fmt(p.maxPhotos)}</span>
    },
    {
      header: "Team",
      accessor: "teamMembers",
      render: (p) => <span className="text-sm font-semibold text-slate-700">{fmt(p.teamMembers)}</span>
    },
    {
      header: "Subscribers",
      accessor: "subscriberCount",
      render: (plan) => {
        const count = calculatedStats.subscriberCounts[plan._id] ?? plan.subscriberCount ?? 0;
        return (
          <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-900">
            <Users size={13} className="text-slate-400" /> {count}
          </span>
        );
      },
    },
    {
      header: "Status",
      accessor: "status",
      render: (plan) => (
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${plan.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
          {plan.status}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: "actions",
      align: "right",
      render: (plan) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => openEditForm(plan)}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Edit">
            <Edit size={15} />
          </button>
          {plan.status === "Active" ? (
            <button
              onClick={() => handleToggleStatus(plan._id, "Inactive")}
              className="p-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 transition cursor-pointer"
              title="Deactivate Plan"
            >
              <PauseCircle size={15} />
            </button>
          ) : plan.status === "Inactive" ? (
            <button
              onClick={() => handleToggleStatus(plan._id, "Active")}
              className="p-1.5 rounded-lg border border-emerald-100 text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
              title="Activate Plan"
            >
              <PlayCircle size={15} />
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 mx-auto space-y-8 animate-fadeIn">

      {toast && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
          <CheckCircle2 className="text-emerald-400" size={20} />
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">Subscriptions</h2>
        <p className="text-sm text-slate-500 mt-1">Define subscription tiers, manually override contracts, and audit changes</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Plans */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-bl-3xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Plans</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.totalPlans || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                <CreditCard className="text-indigo-600 w-5 h-5" />
              </div>
            </div>
          </div>

        </div>

        {/* Active Plans */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-bl-3xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Plans</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.activePlans || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <Users className="text-emerald-600 w-5 h-5" />
              </div>
            </div>
          </div>

        </div>

        {/* Monthly Revenue */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-bl-3xl group-hover:bg-purple-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Revenue</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
                  ${calculatedStats.monthlyRevenue || stats.monthlyRevenue || 0}
                </h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
                <DollarSign className="text-purple-600 w-5 h-5" />
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Subscription Plans</h2>
              <p className="text-xs text-slate-500 mt-1">{totalCount} plan(s) available</p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search plans..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-52 bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-1">
                <button
                  onClick={() => setViewMode("table")}
                  className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${viewMode === "table"
                    ? "bg-white shadow text-slate-900"
                    : "text-slate-500 hover:text-slate-700"
                    }`}
                >
                  <Table2 size={14} /> Table
                </button>

                <button
                  onClick={() => setViewMode("cards")}
                  className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${viewMode === "cards"
                    ? "bg-white shadow text-slate-900"
                    : "text-slate-500 hover:text-slate-700"
                    }`}
                >
                  <LayoutGrid size={14} /> Compare
                </button>
              </div>

              <button
                onClick={openCreateForm}
                className="cursor-pointer flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl transition text-sm shadow-sm"
              >
                <Plus size={16} /> Create Plan
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {viewMode === "table" && (
              <DataTable
                columns={columns}
                data={plans}
                emptyStateMessage={
                  <div className="py-12 text-center">
                    <p className="font-semibold text-slate-900">No plans found</p>
                    <p className="text-slate-500 text-sm mt-1">
                      Try adjusting your search.
                    </p>
                  </div>
                }
              />
            )}

            {viewMode === "cards" && (
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 bg-slate-50/30">
                {plans.map((plan, index) => {
                  const gradients = [
                    "from-sky-400 to-blue-500",
                    "from-blue-500 to-indigo-500",
                    "from-indigo-500 to-purple-600",
                    "from-purple-500 to-pink-600",
                  ];
                  const gradient = gradients[index % gradients.length];

                  return (
                    <div
                      key={plan._id}
                      className="relative rounded-2xl bg-white border border-slate-200 p-6 flex flex-col gap-5 hover:-translate-y-1.5 transition-all duration-300 shadow-sm hover:shadow-lg overflow-hidden"
                    >
                      <div
                        className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${gradient}`}
                      />

                      <div className="flex items-start justify-between mt-1">
                        <h3 className="font-extrabold text-slate-900 text-xl tracking-tight block">
                          {plan.planName}
                        </h3>

                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-lg border ${plan.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-150"
                            : "bg-slate-100 text-slate-500 border-slate-250"
                            }`}
                        >
                          {plan.status}
                        </span>
                      </div>

                      <div className="py-2 border-b border-slate-100">
                        <p className="text-3xl font-black tracking-tight text-slate-900">
                          {plan.price === "Custom" ? "Custom" : `$${plan.price}`}
                          {plan.price !== "Custom" && (
                            <span className="text-sm font-semibold text-slate-400">
                              /mo
                            </span>
                          )}
                        </p>

                        <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                          {(() => {
                            const count =
                              calculatedStats.subscriberCounts[plan._id] ??
                              plan.subscriberCount ??
                              0;
                            return `${count} active subscriber${count !== 1 ? "s" : ""
                              }`;
                          })()}
                        </p>
                      </div>

                      <div className="space-y-3.5 flex-1 pt-1">
                        {[
                          {
                            icon: (
                              <HardDrive
                                size={14}
                                className="text-slate-400 shrink-0"
                              />
                            ),
                            label: "Storage",
                            val: plan.storageLimit,
                          },
                          {
                            icon: (
                              <Zap size={14} className="text-slate-400 shrink-0" />
                            ),
                            label: "Events",
                            val: fmt(plan.maxEvents),
                          },
                          {
                            icon: (
                              <Image size={14} className="text-slate-400 shrink-0" />
                            ),
                            label: "Photos",
                            val: fmt(plan.maxPhotos),
                          },
                          {
                            icon: (
                              <UserCheck
                                size={14}
                                className="text-slate-400 shrink-0"
                              />
                            ),
                            label: "Team Members",
                            val: fmt(plan.teamMembers),
                          },
                        ].map((feat) => (
                          <div
                            key={feat.label}
                            className="flex items-center justify-between text-xs pb-2 border-b border-slate-50 last:border-b-0 last:pb-0"
                          >
                            <span className="flex items-center gap-2 text-slate-500 font-medium">
                              {feat.icon}
                              {feat.label}
                            </span>

                            <span className="font-extrabold text-slate-800">
                              {feat.val}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2 pt-3 border-t border-slate-100 mt-2">
                        <button
                          onClick={() => openEditForm(plan)}
                          className="cursor-pointer p-2.5 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all duration-200"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => setDeactivatingPlan(plan)}
                          className={`cursor-pointer p-2.5 rounded-xl transition-all duration-200 ${plan.status === "Active"
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            }`}
                          title={plan.status === "Active" ? "Deactivate" : "Reactivate"}
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              itemName="plans"
              currentCount={plans.length}
              totalCount={totalCount}
            />
          </>
        )}
      </div>

      <CreatePlan
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingPlan(null);
        }}
        plan={editingPlan ? {
          name: editingPlan.planName,
          price: editingPlan.price,
          storage: editingPlan.storageLimit,
          events: editingPlan.maxEvents,
          photos: editingPlan.maxPhotos,
          aiScans: editingPlan.aiScanLimit,
          teamMembers: editingPlan.teamMembers,
        } : null}
        onSave={handleSavePlan}
      />

      <DeactivatePlan
        isOpen={deactivatingPlan !== null}
        onClose={() => setDeactivatingPlan(null)}
        plan={deactivatingPlan ? {
          name: deactivatingPlan.planName,
          status: deactivatingPlan.status
        } : null}
        onConfirm={() => handleToggleStatus(deactivatingPlan)}
      />
    </div>
  );
};

export default Plans;