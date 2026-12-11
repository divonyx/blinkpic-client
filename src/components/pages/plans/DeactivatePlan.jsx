import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import Modal from "../../ui/Modal";

const DeactivatePlan = ({ isOpen, onClose, plan, onConfirm }) => {
  const [submitting, setSubmitting] = useState(false);

  const isActive = plan?.status === "Active";

  const handleConfirm = async () => {
    try {
      setSubmitting(true);
      await onConfirm(plan);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isActive ? "Deactivate Plan" : "Reactivate Plan"}
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        <div
          className={`flex items-start gap-3 p-4 rounded-xl border ${isActive ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200"
            }`}
        >
          <AlertTriangle
            size={20}
            className={`${isActive ? "text-red-500" : "text-emerald-500"} shrink-0`}
          />
          <p className={`text-sm ${isActive ? "text-red-700" : "text-emerald-700"}`}>
            {isActive
              ? `Deactivating "${plan?.name}" will prevent new signups. Existing subscribers retain access until their contract expiry.`
              : `Reactivating "${plan?.name}" will make it available for new subscriptions again.`}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition disabled:opacity-50 cursor-pointer ${isActive ? "bg-red-500 hover:bg-red-600" : "bg-emerald-500 hover:bg-emerald-600"
              }`}
          >
            {submitting ? "Please wait..." : isActive ? "Yes, Deactivate" : "Yes, Reactivate"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeactivatePlan;