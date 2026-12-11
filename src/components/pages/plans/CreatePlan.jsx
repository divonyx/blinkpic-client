import { useState, useEffect } from "react";
import Modal from "../../ui/Modal";

const EMPTY_FORM = {
  name: "",
  price: "",
  storage: "",
  events: "",
  photos: "",
  aiScans: "",
  teamMembers: "",
};

const CreatePlan = ({ isOpen, onClose, plan, onSave }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const isEditMode = Boolean(plan);

  useEffect(() => {
    if (isOpen) {
      setForm(
        plan
          ? {
            name: plan.name ?? "",
            price: plan.price ?? "",
            storage: plan.storage ?? "",
            events: plan.events ?? "",
            photos: plan.photos ?? "",
            aiScans: plan.aiScans ?? "",
            teamMembers: plan.teamMembers ?? "",
          }
          : EMPTY_FORM
      );
      setErrors({});
      setSubmitting(false);
    }
  }, [isOpen, plan]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Plan name is required";
    if (!form.price.trim()) errs.price = "Price is required";
    if (!form.storage.trim()) errs.storage = "Storage limit is required";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      setSubmitting(true);
      await onSave(form);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit Plan" : "Create New Plan"}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 space-y-1.5">
            <label className="text-xs font-bold text-slate-600">Plan Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Starter"
              className="w-full border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 border-slate-200"
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">Price ($/mo) *</label>
            <input
              type="text"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              placeholder='e.g. 49 or "Custom"'
              className="w-full border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 border-slate-200"
            />
            {errors.price && <p className="text-xs text-red-500">{errors.price}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">Storage Limit *</label>
            <input
              type="text"
              value={form.storage}
              onChange={(e) => setForm((f) => ({ ...f, storage: e.target.value }))}
              placeholder='e.g. "500 GB"'
              className="w-full border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 border-slate-200"
            />
            {errors.storage && <p className="text-xs text-red-500">{errors.storage}</p>}
          </div>

          {[
            { key: "events", label: "Max Events", placeholder: 'e.g. 50 or "Unlimited"' },
            { key: "photos", label: "Max Photos", placeholder: 'e.g. 25000 or "Unlimited"' },
            { key: "teamMembers", label: "Team Members", placeholder: 'e.g. 5 or "Unlimited"' },
          ].map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">{label}</label>
              <input
                type="text"
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (isEditMode ? "Saving..." : "Creating...") : isEditMode ? "Save Changes" : "Create Plan"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreatePlan;