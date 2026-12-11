import { useEffect, useMemo, useState } from 'react';
import { CreditCard, Check, ArrowRight, AlertTriangle, Download, X, Loader2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import DataTable from '../../ui/DataTable';
import Pagination from '../../ui/Pagination';
import billingServices from '../../redux/services/studioServices/billiingServices';

const formatDate = (isoString) => {
    if (!isoString) return '—';
    return new Date(isoString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

const formatCurrency = (amount) => {
    const num = Number(amount);
    return Number.isNaN(num) ? amount : `$${num.toFixed(2)}`;
};

const formatStorage = (storageLimit) => {
    if (!storageLimit) return '—';
    const str = String(storageLimit);
    return /gb|tb/i.test(str) ? str : `${str} GB`;
};

const buildFeatureList = (plan) => {
    if (!plan) return [];
    return [
        `Up to ${plan.maxEvents} events per month`,
        `${formatStorage(plan.storageLimit)} storage`,
        `${plan.aiScanLimit} AI face recognition scans/mo`,
        `Up to ${plan.maxPhotos} photos storage`,
        `Up to ${plan.teamMembers} team member seats`,
    ];
};

const downloadInvoicePDF = (row, studio) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const MARGIN = 48;

    doc.setFillColor(15, 23, 42)
    doc.rect(0, 0, W, 80, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text('BlinkPic', MARGIN, 50);
    doc.setFontSize(11);
    doc.setTextColor(148, 163, 184);
    doc.text('INVOICE', W - MARGIN, 50, { align: 'right' });
    let y = 110;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(15, 23, 42);
    doc.text(row.id, MARGIN, y);
    const statusColor = row.status === 'Paid'
        ? [16, 185, 129]
        : row.status === 'Unpaid'
            ? [245, 158, 11]
            : [239, 68, 68];
    doc.setFillColor(...statusColor);
    doc.roundedRect(MARGIN, y + 10, 52, 18, 4, 4, 'F');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text(row.status.toUpperCase(), MARGIN + 26, y + 22, { align: 'center' });

    y += 50;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.8);
    doc.line(MARGIN, y, W - MARGIN, y);

    y += 28;
    const COL2 = W / 2 + 10;

    const drawRow = (label, value, yPos, isRight = false) => {
        const x = isRight ? COL2 : MARGIN;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(label.toUpperCase(), x, yPos);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text(value, x, yPos + 16);
    };

    drawRow('Billing Date', row.date, y, false);
    drawRow('Amount', row.amount, y, true);

    y += 46;
    drawRow('Plan', row.plan, y, false);
    drawRow('Payment Method', 'Credit Card', y, true);

    if (studio?.studioName) {
        y += 46;
        drawRow('Studio', studio.studioName, y, false);
        if (studio?.email) drawRow('Email', studio.email, y, true);
    }

    y += 70;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(MARGIN, y, W - MARGIN * 2, 72, 8, 8, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.roundedRect(MARGIN, y, W - MARGIN * 2, 72, 8, 8, 'S');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('TOTAL AMOUNT DUE', MARGIN + 18, y + 24);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(244, 63, 94);
    doc.text(row.amount, MARGIN + 18, y + 55);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Status: ${row.status}  •  ${row.date}`, W - MARGIN - 18, y + 55, { align: 'right' });

    const footerY = doc.internal.pageSize.getHeight() - 40;
    doc.setFillColor(248, 250, 252);
    doc.rect(0, footerY - 10, W, 50, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('BlinkPic · support@blinkpic.com', MARGIN, footerY + 10);
    doc.text(`Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, W - MARGIN, footerY + 10, { align: 'right' });
    doc.save(`${row.id}.pdf`);
};

const Billing = () => {
    const [isAutoRenew, setIsAutoRenew] = useState(true);
    const [autoRenewSaving, setAutoRenewSaving] = useState(false);
    const [showPlansModal, setShowPlansModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showUpdateCardModal, setShowUpdateCardModal] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [studio, setStudio] = useState(null);
    const [currentPlan, setCurrentPlan] = useState(null);
    const [allPlans, setAllPlans] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [cancelling, setCancelling] = useState(false);
    const [upgradingPlanId, setUpgradingPlanId] = useState(null);
    const [cardDetails, setCardDetails] = useState(null);
    const [cardSaving, setCardSaving] = useState(false);
    const [cardError, setCardError] = useState("");
    const [cardForm, setCardForm] = useState({
        cardNumber: "",
        expiryDate: "",
        cvc: "",
        nameOnCard: ""
    });

    const loadBillingData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [currentPlanRes, plansRes, historyRes] = await Promise.all([
                billingServices.getCurrentPlan(),
                billingServices.getPlans(),
                billingServices.getHistory(),
            ]);

            if (currentPlanRes?.success) {
                setStudio(currentPlanRes.data.studio);
                setCurrentPlan(currentPlanRes.data.currentPlan);
                setIsAutoRenew(Boolean(currentPlanRes.data.studio?.autoRenewal));
            }

            if (plansRes?.success) {
                setAllPlans(plansRes.data || []);
            }

            if (historyRes?.success) {
                setInvoices(historyRes.data || []);
            }

            try {
                const cardRes = await billingServices.getCardDetails();
                if (cardRes?.success) {
                    setCardDetails(cardRes.data);
                }
            } catch (_) {
            }
        } catch (err) {
            console.error('Failed to load billing data:', err);
            setError('Unable to load billing information. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBillingData();

        // Load Razorpay Checkout script dynamically
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const pageSize = 10;
    const totalPages = Math.ceil(invoices.length / pageSize) || 1;
    const startIndex = (currentPage - 1) * pageSize;

    const mappedInvoices = useMemo(() => {
        return invoices.map((inv) => ({
            id: inv.invoiceNo,
            date: formatDate(inv.startDate || inv.createdAt),
            amount: formatCurrency(inv.amount),
            plan: `${inv.planId?.planName ?? 'Unknown'} (${inv.billingCycle})`,
            status: inv.paymentStatus,
        }));
    }, [invoices]);

    const paginatedInvoices = mappedInvoices.slice(startIndex, startIndex + pageSize);

    const invoiceColumns = [
        {
            header: "Invoice ID",
            accessor: "id",
            render: (row) => <span className="font-bold text-slate-800">{row.id}</span>
        },
        {
            header: "Billing Date",
            accessor: "date"
        },
        {
            header: "Amount",
            accessor: "amount"
        },
        {
            header: "Plan Details",
            accessor: "plan",
            render: (row) => <span className="text-slate-500 font-semibold">{row.plan}</span>
        },
        {
            header: "Payment Status",
            accessor: "status",
            render: (row) => (
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${row.status === 'Paid'
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50'
                    : row.status === 'Unpaid'
                        ? 'bg-amber-50 text-amber-600 border border-amber-100/50'
                        : 'bg-rose-50 text-rose-600 border border-rose-100/50'
                    }`}>
                    {row.status}
                </span>
            )
        },
        {
            header: "Download",
            accessor: "id",
            align: "right",
            render: (row) => (
                <button
                    onClick={() => downloadInvoicePDF(row, studio)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50/50 rounded-lg transition-all cursor-pointer"
                    title={`Download ${row.id}`}
                >
                    <Download className="w-4 h-4" />
                </button>
            )
        }
    ];

    const platformPlans = useMemo(() => {
        return allPlans.map((plan) => ({
            id: plan._id,
            name: plan.planName,
            price: `$${plan.price}`,
            events: `${plan.maxEvents} / mo`,
            storage: formatStorage(plan.storageLimit),
            scans: `${plan.aiScanLimit} / mo`,
            current: currentPlan && plan._id === currentPlan._id,
            color: currentPlan && plan._id === currentPlan._id
                ? "border-rose-200/50 ring-2 ring-rose-500/20"
                : "border-slate-100",
        }));
    }, [allPlans, currentPlan]);

    const handleToggleAutoRenew = async () => {
        const next = !isAutoRenew;
        setActionError(null);
        setAutoRenewSaving(true);
        setIsAutoRenew(next);
        try {
            const res = await billingServices.updateAutoRenewal(next);
            if (!res?.success) throw new Error('Update failed');
        } catch (err) {
            console.error('Failed to update auto-renewal:', err);
            setIsAutoRenew(!next);
            setActionError('Could not update auto-renewal. Please try again.');
        } finally {
            setAutoRenewSaving(false);
        }
    };

    const handleCancelPlan = async () => {
        setActionError(null);
        setCancelling(true);
        try {
            const res = await billingServices.cancelPlan();
            if (!res?.success) throw new Error('Cancel failed');
            setShowCancelModal(false);
            await loadBillingData();
        } catch (err) {
            console.error('Failed to cancel plan:', err);
            setActionError('Could not cancel your plan. Please try again.');
        } finally {
            setCancelling(false);
        }
    };

    const handleUpgradePlan = async (planId) => {
        setActionError(null);
        setUpgradingPlanId(planId);
        try {
            // 1. Create order on backend
            const orderRes = await billingServices.createOrder(planId);
            if (!orderRes?.success) throw new Error(orderRes?.message || 'Order creation failed');

            // 2. Open Razorpay modal
            const options = {
                key: "rzp_test_TC4raSIlrUPvrK",
                amount: orderRes.amount,
                currency: orderRes.currency,
                name: "BlinkPic",
                description: "Subscription Plan Upgrade",
                order_id: orderRes.orderId,
                handler: async function (response) {
                    setUpgradingPlanId(planId);
                    try {
                        // 3. Verify payment signature on backend
                        const verifyRes = await billingServices.verifyPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planId: planId
                        });

                        if (verifyRes?.success) {
                            setShowPlansModal(false);
                            await loadBillingData();
                        } else {
                            setActionError(verifyRes?.message || "Payment verification failed.");
                        }
                    } catch (verifyErr) {
                        console.error("Verification error:", verifyErr);
                        setActionError(verifyErr?.response?.data?.message || "Payment verification failed. Please contact support.");
                    } finally {
                        setUpgradingPlanId(null);
                    }
                },
                prefill: {
                    name: studio?.fullName || "",
                    email: studio?.email || "",
                    contact: studio?.phoneNumber || ""
                },
                theme: {
                    color: "#F43F5E"
                },
                modal: {
                    ondismiss: function () {
                        setUpgradingPlanId(null);
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();

        } catch (err) {
            console.error('Failed to upgrade plan:', err);
            setActionError(err?.response?.data?.message || 'Could not change your plan. Please try again.');
            setUpgradingPlanId(null);
        }
    };

    const handleOpenUpdateCard = () => {
        setCardForm({
            cardNumber: cardDetails?.cardNumber || "",
            expiryDate: cardDetails?.expiryDate || "",
            cvc: cardDetails?.cvc || "",
            nameOnCard: cardDetails?.nameOnCard || "",
        });
        setCardError("");
        setShowUpdateCardModal(true);
    };

    const handleSaveCard = async () => {
        const { cardNumber, expiryDate, cvc, nameOnCard } = cardForm;
        if (!cardNumber.trim() || !expiryDate.trim() || !cvc.trim() || !nameOnCard.trim()) {
            setCardError("All card fields are required.");
            return;
        }
        setCardSaving(true);
        setCardError("");
        try {
            const res = await billingServices.updateCardDetails({
                cardNumber,
                expiryDate,
                cvc,
                nameOnCard
            });
            if (!res?.success) throw new Error('Save failed');
            setCardDetails(res.data);
            setShowUpdateCardModal(false);
        } catch (err) {
            console.error('Failed to save card:', err);
            setCardError(err?.response?.data?.message || 'Could not save card details. Please try again.');
        } finally {
            setCardSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8">
                <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl p-6 text-sm font-semibold">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-8 mx-auto space-y-8 animate-fade-in-up">
            <div>
                <h2 className="text-3xl font-extrabold text-slate-800">Billing & Subscriptions</h2>
                <p className="text-sm text-slate-500 mt-1">Manage your subscriptions, limits quota, and invoices.</p>
            </div>

            {actionError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl p-4 text-xs font-semibold flex items-center justify-between">
                    <span>{actionError}</span>
                    <button
                        onClick={() => setActionError(null)}
                        className="text-rose-400 hover:text-rose-600">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                <div className="bg-white p-4 md:p-6 rounded-3xl border border-rose-100/25 shadow-sm lg:col-span-2 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-rose-500/10 to-transparent rounded-bl-full pointer-events-none" />
                    <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <span className="px-2.5 py-1 bg-rose-50/70 border border-rose-100/30 text-rose-600 rounded-lg font-bold text-[10px] uppercase tracking-wider">
                                    Current Plan
                                </span>
                                <h3 className="text-3xl font-black text-slate-800 mt-2">{currentPlan?.planName ?? '—'} Plan</h3>
                            </div>
                            <div className="sm:text-right">
                                <h4 className="text-3xl font-black text-rose-500">${currentPlan?.price ?? '0'}<span className="text-xs text-slate-400 font-bold"> / mo</span></h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Next bill: {formatDate(studio?.subscriptionEndDate)}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-6 border-t border-slate-100">
                            {buildFeatureList(currentPlan).map((feat) => (
                                <div key={feat} className="flex items-center gap-2.5 text-xs text-slate-600 font-semibold">
                                    <div className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                                        <Check className="w-3 h-3" />
                                    </div>
                                    <span>{feat}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                            <button
                                onClick={() => setShowPlansModal(true)}
                                className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-rose-500/10 transition-all cursor-pointer"
                            >
                                Upgrade Plan <ArrowRight className="w-4 h-4" />
                            </button>
                            {/* <button
                                onClick={() => setShowCancelModal(true)}
                                className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-rose-50 text-rose-500 border border-rose-100/80 text-xs font-bold rounded-2xl flex items-center justify-center transition-all cursor-pointer"
                            >
                                Cancel Plan
                            </button> */}
                        </div>
                        <button
                            onClick={() => setShowPlansModal(true)}
                            className="text-xs font-bold text-slate-500 hover:text-rose-500 transition-colors cursor-pointer"
                        >
                            View all platform plans
                        </button>
                    </div>
                </div>

                {/* <div className="bg-white p-4 md:p-6 rounded-3xl border border-rose-100/25 shadow-sm flex flex-col justify-between">
                    <div>
                        <h4 className="text-sm font-extrabold text-slate-800 mb-4">Payment Method</h4>

                        <div className="bg-gradient-to-br from-slate-900 to-slate-850 p-5 rounded-2xl text-white shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-12 -mt-12 pointer-events-none" />
                            <div className="flex justify-between items-start mb-8">
                                <CreditCard className="w-8 h-8 text-rose-300" />
                                <span className="text-[10px] font-extrabold tracking-widest uppercase opacity-70">Credit Card</span>
                            </div>
                            <p className="text-lg font-mono tracking-widest">
                                {cardDetails?.cardNumber
                                    ? `•••• •••• •••• ${String(cardDetails.cardNumber).replace(/\s/g, '').slice(-4)}`
                                    : '•••• •••• •••• ——'}
                            </p>
                            <div className="flex justify-between items-end mt-6">
                                <div>
                                    <p className="text-[9px] uppercase tracking-wider opacity-50">Expiry Date</p>
                                    <p className="text-xs font-bold font-mono">{cardDetails?.expiryDate || '—— / ——'}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] uppercase tracking-wider opacity-50">Name on Card</p>
                                    <p className="text-xs font-bold">{cardDetails?.nameOnCard || '——'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
                            <div>
                                <h5 className="text-xs font-bold text-slate-700">Auto-Renewal</h5>
                                <p className="text-[10px] text-slate-400 font-medium">Billed automatically every cycle.</p>
                            </div>
                            <button
                                onClick={handleToggleAutoRenew}
                                disabled={autoRenewSaving}
                                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-60 ${isAutoRenew ? 'bg-rose-500' : 'bg-slate-200'
                                    }`}
                            >
                                <span className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${isAutoRenew ? 'left-6' : 'left-1'
                                    }`} />
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={handleOpenUpdateCard}
                        className="w-full mt-6 py-2.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                    >
                        Update Card Details
                    </button>
                </div> */}
            </div>

            <div className="bg-white p-4 md:p-6 rounded-3xl border border-rose-100/25 shadow-sm">
                <div className="mb-6">
                    <h3 className="text-base font-extrabold text-slate-800">Billing Invoice History</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Audit log of your membership transactions.</p>
                </div>

                <div className="bg-white rounded-2xl border border-rose-100/20 shadow-sm overflow-hidden">
                    <DataTable
                        columns={invoiceColumns}
                        data={paginatedInvoices}
                        variant="rose"
                    />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        itemName="invoices"
                        currentCount={paginatedInvoices.length}
                        totalCount={mappedInvoices.length}
                        variant="rose"
                    />
                </div>
            </div>

            {showPlansModal && (
                <div className="fixed inset-0 bg-slate-950/30 backdrop-blur-sm z-50 flex items-center justify-center p-2 md:p-6">
                    <div className="bg-white rounded-3xl max-w-4xl w-full p-6 border border-rose-100/20 shadow-2xl relative animate-fade-in-up">
                        <button
                            onClick={() => setShowPlansModal(false)}
                            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="mb-6 max-w-xl mx-auto">
                            <h3 className="text-xl font-extrabold text-slate-800">Select blinkpic Membership Plan</h3>
                            <p className="text-xs text-slate-500 mt-1">Scale storage limits and active AI scans dynamically as your photography portfolio expands.</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                            {platformPlans.map((plan) => {
                                const isUpgrading = upgradingPlanId === plan.id;
                                return (
                                    <div
                                        key={plan.id}
                                        className={`bg-white p-5 rounded-2xl border flex flex-col justify-between ${plan.color}`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-sm font-extrabold text-slate-800">{plan.name}</h4>
                                                {plan.current && (
                                                    <span className="px-1.5 py-0.5 bg-rose-50 text-rose-500 rounded text-[8px] font-black uppercase border border-rose-100/30">Active</span>
                                                )}
                                            </div>
                                            <h5 className="text-2xl font-black text-slate-800 mt-2">{plan.price}</h5>

                                            <div className="space-y-2 mt-4 pt-4 border-t border-slate-50 text-[10px] font-bold text-slate-500">
                                                <p className="flex justify-between">
                                                    <span>Max Events:</span>
                                                    <span className="text-slate-800">{plan.events}</span>
                                                </p>
                                                <p className="flex justify-between">
                                                    <span>Storage limit:</span>
                                                    <span className="text-slate-800">{plan.storage}</span>
                                                </p>
                                                <p className="flex justify-between">
                                                    <span>AI scans:</span>
                                                    <span className="text-slate-800">{plan.scans}</span>
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => handleUpgradePlan(plan.id)}
                                            disabled={plan.current || isUpgrading || upgradingPlanId !== null}
                                            className={`w-full py-2 rounded-xl text-[10px] font-extrabold uppercase mt-6 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${plan.current
                                                ? 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed'
                                                : 'bg-rose-500 hover:bg-rose-600 text-white shadow-sm shadow-rose-500/10 disabled:opacity-60'
                                                }`}
                                        >
                                            {isUpgrading && <Loader2 className="w-3 h-3 animate-spin" />}
                                            {plan.current ? "Current Plan" : isUpgrading ? "Switching..." : "Choose Plan"}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {showCancelModal && (
                <div className="fixed inset-0 bg-slate-950/30 backdrop-blur-sm z-50 flex items-center justify-center p-2 md:p-6">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-rose-100/20 shadow-2xl relative animate-fade-in-up">
                        <button
                            onClick={() => setShowCancelModal(false)}
                            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="text-center p-4">
                            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100/30 flex items-center justify-center text-rose-500 mx-auto mb-4">
                                <AlertTriangle className="w-6 h-6" />
                            </div>
                            <h3 className="text-base font-extrabold text-slate-800">Cancel Your blinkpic Membership?</h3>
                            <p className="text-xs text-slate-500 mt-2 font-medium leading-relaxed">
                                If you cancel now, you will lose access to AI Face Search matching, client proofing approvals, and automatic watermarking filters.
                            </p>

                            <div className="bg-rose-50/40 border border-rose-100/30 rounded-2xl p-4 mt-6">
                                <p className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Exclusive Retention Discount</p>
                                <p className="text-xs text-slate-600 font-semibold mt-1">
                                    Stay with us and get 30% off your next 3 billing cycles automatically applied.
                                </p>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowCancelModal(false)}
                                    disabled={cancelling}
                                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                                >
                                    Claim 30% Off Discount
                                </button>
                                <button
                                    onClick={handleCancelPlan}
                                    disabled={cancelling}
                                    className="flex-1 py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                                >
                                    {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    {cancelling ? "Cancelling..." : "Cancel Anyway"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showUpdateCardModal && (
                <div className="fixed inset-0 bg-slate-950/30 backdrop-blur-sm z-50 flex items-center justify-center p-2 md:p-6">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-rose-100/20 shadow-2xl relative animate-fade-in-up">
                        <button
                            onClick={() => setShowUpdateCardModal(false)}
                            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="p-2">
                            <h3 className="text-lg font-extrabold text-slate-800 mb-1">Update Payment Method</h3>
                            <p className="text-xs text-slate-500 mb-6">Enter your new credit or debit card details below.</p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Card Number</label>
                                    <div className="relative">
                                        <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            placeholder="0000 0000 0000 0000"
                                            value={cardForm.cardNumber}
                                            onChange={(e) => setCardForm(prev => ({ ...prev, cardNumber: e.target.value }))}
                                            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-500/20 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Expiry Date</label>
                                        <input
                                            type="text"
                                            placeholder="MM/YY"
                                            value={cardForm.expiryDate}
                                            onChange={(e) => setCardForm(prev => ({ ...prev, expiryDate: e.target.value }))}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-500/20 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">CVC</label>
                                        <input
                                            type="text"
                                            placeholder="123"
                                            value={cardForm.cvc}
                                            onChange={(e) => setCardForm(prev => ({ ...prev, cvc: e.target.value }))}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-500/20 transition-all"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Name on Card</label>
                                    <input
                                        type="text"
                                        placeholder="Raj Sharma"
                                        value={cardForm.nameOnCard}
                                        onChange={(e) => setCardForm(prev => ({ ...prev, nameOnCard: e.target.value }))}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-500/20 transition-all"
                                    />
                                </div>

                                {cardError && (
                                    <p className="text-xs text-rose-500 font-semibold">{cardError}</p>
                                )}
                            </div>

                            <button
                                onClick={handleSaveCard}
                                disabled={cardSaving}
                                className="w-full mt-6 py-3 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-rose-500/20 cursor-pointer flex items-center justify-center gap-2"
                            >
                                {cardSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                                {cardSaving ? 'Saving...' : 'Save New Card'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Billing;