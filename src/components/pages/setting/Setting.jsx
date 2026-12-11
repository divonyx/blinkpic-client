import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon, HardDrive, Image, Sparkles, Save,
  CheckCircle2, Mail, Smartphone, Cloud, Database, Sliders, AlertTriangle,
} from "lucide-react";
import settingsService from "../../redux/services/adminServices/settingService";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(true);

  const [config, setConfig] = useState({
    platformName: "",
    senderName: "",
    supportEmail: "",
    defaultLanguage: "",

    emailProvider: "SMTP",
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPass: "",
    sendgridKey: "",

    smsProvider: "Twilio",
    twilioSid: "",
    twilioToken: "",
    twilioNumber: "",
    msg91Key: "",
    msg91Sender: "",

    maintenanceMode: false,
    enableFaceSearch: false,
    enableFaceIndexing: false,
    enableDuplicates: false,
    enableBilling: false,
    enablePublicGalleries: false,
    enableTeamInvites: false,

    termsOfService: "",
    privacyPolicy: "",
    refundPolicy: ""
  });

  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const fetchSettings = async () => {
    try {
      setLoading(true);

      const response = await settingsService.getSettings();
      const data = response.data;
      setConfig({
        platformName: data.general.platformName,
        senderName: data.general.systemEmailSenderName,
        supportEmail: data.general.platformSupportEmail,
        defaultLanguage: data.general.platformLanguage,

        emailProvider: data.thirdParty.email.provider,
        smtpHost: data.thirdParty.email.smtpHost,
        smtpPort: data.thirdParty.email.smtpPort,
        smtpUser: data.thirdParty.email.smtpUsername,
        smtpPass: data.thirdParty.email.smtpPassword,
        sendgridKey: data.thirdParty.email.sendGridApiKey,

        smsProvider: data.thirdParty.sms.provider,
        twilioSid: data.thirdParty.sms.twilioAccountSid,
        twilioToken: data.thirdParty.sms.twilioAuthToken,
        twilioNumber: data.thirdParty.sms.twilioPhoneNumber,
        msg91Key: data.thirdParty.sms.msg91AuthKey,
        msg91Sender: data.thirdParty.sms.msg91SenderId,

        maintenanceMode: data.features.maintenanceMode,
        enableFaceSearch: data.features.aiFaceRecognition,
        enableFaceIndexing: data.features.automaticFaceIndexing,
        enableDuplicates: data.features.duplicatePhotoDetection,
        enableBilling: data.features.stripeSubscriptions,
        enablePublicGalleries: data.features.publicGalleries,
        enableTeamInvites: data.features.studioTeamInvites,

        termsOfService: data.policies.termsOfService,
        privacyPolicy: data.policies.privacyPolicy,
        refundPolicy: data.policies.refundPolicy,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleInputChange = (field, value) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleToggle = (field) => {
    setConfig((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsSaving(true);
      await settingsService.updateGeneralSettings({
        platformName: config.platformName,
        systemEmailSenderName: config.senderName,
        platformSupportEmail: config.supportEmail,
        platformLanguage: config.defaultLanguage,
      });

      await settingsService.updateThirdPartySettings({
        email: {
          provider: config.emailProvider,
          smtpHost: config.smtpHost,
          smtpPort: Number(config.smtpPort),
          smtpUsername: config.smtpUser,
          smtpPassword: config.smtpPass,
          sendGridApiKey: config.sendgridKey,
        },

        sms: {
          provider: config.smsProvider,
          twilioAccountSid: config.twilioSid,
          twilioAuthToken: config.twilioToken,
          twilioPhoneNumber: config.twilioNumber,
          msg91AuthKey: config.msg91Key,
          msg91SenderId: config.msg91Sender,
        },
      });

      await settingsService.updateFeatureSettings({
        maintenanceMode: config.maintenanceMode,
        aiFaceRecognition: config.enableFaceSearch,
        automaticFaceIndexing: config.enableFaceIndexing,
        duplicatePhotoDetection: config.enableDuplicates,
        stripeSubscriptions: config.enableBilling,
        publicGalleries: config.enablePublicGalleries,
        studioTeamInvites: config.enableTeamInvites,
      });

      showToast("Platform configurations updated successfully!");
      fetchSettings();
    } catch (error) {
      showToast(
        error?.response?.data?.message ||
        "Failed to update settings."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const Toggle = ({ enabled, onChange }) => (
    <button
      type="button"
      onClick={onChange}
      className={`cursor-pointer relative inline-flex h-6 w-11 items-center rounded-full transition ${enabled ? "bg-indigo-600" : "bg-slate-300"
        }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${enabled ? "translate-x-6" : "translate-x-1"
          }`}
      />
    </button>
  );

  if (loading) {
    return (
      <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 mx-auto space-y-8 animate-fadeIn">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
          <CheckCircle2 className="text-emerald-400" size={20} />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Settings</h2>
        <p className="text-sm text-slate-500 mt-1">Manage global platform configurations and third-party API providers</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Navigation Sidebar */}
        <div className="w-full lg:w-72 shrink-0 flex flex-col gap-2">
          {[
            {
              id: "general",
              label: "General & Branding",
              sub: "Platform details & naming",
              icon: <SettingsIcon size={18} />
            },
            {
              id: "providers",
              label: "Third-Party Providers",
              sub: "Email & SMS API setups",
              icon: <Cloud size={18} />
            },
            {
              id: "features",
              label: "Features & System",
              sub: "Global feature toggle flags",
              icon: <Sliders size={18} />
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-start gap-4 px-5 py-4 rounded-2xl text-left transition-all duration-350 border cursor-pointer ${activeTab === tab.id
                ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/10 -translate-y-0.5"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300"
                }`}
            >
              <span className={`p-2 rounded-xl mt-0.5 transition ${activeTab === tab.id ? "bg-indigo-700 text-white" : "bg-slate-50 text-slate-500 border border-slate-100"
                }`}>
                {tab.icon}
              </span>
              <div>
                <span className="font-bold text-sm block">{tab.label}</span>
                <span className={`text-[11px] block mt-0.5 ${activeTab === tab.id ? "text-indigo-200" : "text-slate-400"
                  }`}>{tab.sub}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Configurations Card */}
        <div className="flex-1 bg-white border border-slate-200 rounded-3xl p-8 shadow-sm relative overflow-hidden">
          <form onSubmit={handleSubmit} className="space-y-8">

            {/*  General & Branding  */}
            {activeTab === "general" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold text-slate-900 text-xl leading-snug">General Configurations</h3>
                  <p className="text-xs text-slate-500 mt-1">Control basic details, support channels, and global platform naming details</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">Platform Name</label>
                    <input
                      value={config.platformName}
                      onChange={(e) =>
                        handleInputChange("platformName", e.target.value)
                      }
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold transition-all duration-200 text-slate-800"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">System Emails Sender Name</label>
                    <input
                      type="text"
                      value={config.senderName}
                      onChange={(e) => handleInputChange("senderName", e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold transition-all duration-200 text-slate-800"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">Platform Support Email</label>
                    <input
                      type="email"
                      value={config.supportEmail}
                      onChange={(e) => handleInputChange("supportEmail", e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold transition-all duration-200 text-slate-800"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {/*  Third-Party Providers  */}
            {activeTab === "providers" && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-bold text-slate-900 text-xl leading-snug">Third-Party Services Setup</h3>
                  <p className="text-xs text-slate-500 mt-1">Manage SMTP hosts, automated transactional SMS configs, and S3 credentials</p>
                </div>

                <div className="space-y-6 pt-4 border-t border-slate-100">
                  {/* Email Gateway Card */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
                      <div className="flex items-center gap-2.5">
                        <span className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
                          <Mail size={16} />
                        </span>
                        <span className="text-sm font-bold text-slate-800">Email Dispatch Provider</span>
                      </div>
                      <div className="flex bg-slate-250/60 bg-slate-200 rounded-xl p-1 gap-1 shrink-0 self-start sm:self-auto">
                        {["SMTP", "SendGrid"].map((prov) => (
                          <button
                            key={prov}
                            type="button"
                            onClick={() => handleInputChange("emailProvider", prov)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${config.emailProvider === prov
                              ? "bg-white shadow text-slate-900"
                              : "text-slate-500 hover:text-slate-700"
                              }`}
                          >
                            {prov}
                          </button>
                        ))}
                      </div>
                    </div>

                    {config.emailProvider === "SMTP" ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">SMTP Host</label>
                          <input
                            type="text"
                            value={config.smtpHost}
                            onChange={(e) => handleInputChange("smtpHost", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">SMTP Port</label>
                          <input
                            type="text"
                            value={config.smtpPort}
                            onChange={(e) => handleInputChange("smtpPort", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">SMTP Username</label>
                          <input
                            type="text"
                            value={config.smtpUser}
                            onChange={(e) => handleInputChange("smtpUser", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">SMTP Password</label>
                          <input
                            type="password"
                            value={config.smtpPass}
                            onChange={(e) => handleInputChange("smtpPass", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5 pt-2">
                        <label className="text-xs font-bold text-slate-600 block">SendGrid API Key</label>
                        <input
                          type="password"
                          value={config.sendgridKey}
                          onChange={(e) => handleInputChange("sendgridKey", e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                        />
                      </div>
                    )}
                  </div>

                  {/* SMS Gateway Card */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
                      <div className="flex items-center gap-2.5">
                        <span className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
                          <Smartphone size={16} />
                        </span>
                        <span className="text-sm font-bold text-slate-800">SMS Notification Provider</span>
                      </div>
                      <div className="flex bg-slate-250/60 bg-slate-200 rounded-xl p-1 gap-1 shrink-0 self-start sm:self-auto">
                        {["Twilio", "MSG91"].map((prov) => (
                          <button
                            key={prov}
                            type="button"
                            onClick={() => handleInputChange("smsProvider", prov)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${config.smsProvider === prov
                              ? "bg-white shadow text-slate-900"
                              : "text-slate-500 hover:text-slate-700"
                              }`}
                          >
                            {prov}
                          </button>
                        ))}
                      </div>
                    </div>

                    {config.smsProvider === "Twilio" ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">Twilio Account SID</label>
                          <input
                            type="text"
                            value={config.twilioSid}
                            onChange={(e) => handleInputChange("twilioSid", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">Twilio Auth Token</label>
                          <input
                            type="password"
                            value={config.twilioToken}
                            onChange={(e) => handleInputChange("twilioToken", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5 col-span-1 md:col-span-2">
                          <label className="text-xs font-bold text-slate-600 block">Twilio Phone Number</label>
                          <input
                            type="text"
                            value={config.twilioNumber}
                            onChange={(e) => handleInputChange("twilioNumber", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">MSG91 Auth Key</label>
                          <input
                            type="password"
                            value={config.msg91Key}
                            onChange={(e) => handleInputChange("msg91Key", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 block">MSG91 Sender ID</label>
                          <input
                            type="text"
                            value={config.msg91Sender}
                            onChange={(e) => handleInputChange("msg91Sender", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-semibold text-slate-800"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Feature Flags & Maintenance  */}
            {activeTab === "features" && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-bold text-slate-900 text-xl leading-snug">Feature Toggle & Security Flags</h3>
                  <p className="text-xs text-slate-500 mt-1">Control active platform options, toggle background processing engines, or configure status settings</p>
                </div>

                <div className="space-y-6 pt-4 border-t border-slate-100">
                  {/* Maintenance Mode Card */}
                  <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${config.maintenanceMode
                    ? "bg-rose-50 border-rose-200 text-rose-900"
                    : "bg-emerald-50 border-emerald-250 text-emerald-900"
                    }`}>
                    <div className="flex gap-3.5 items-start">
                      <AlertTriangle className={`w-6 h-6 shrink-0 mt-0.5 ${config.maintenanceMode ? "text-rose-600 animate-pulse" : "text-emerald-600"
                        }`} />
                      <div className="space-y-1">
                        <span className="font-bold text-sm leading-tight text-slate-900 block">
                          {config.maintenanceMode ? "Platform Maintenance Mode: ACTIVE" : "Platform State: Online (Healthy)"}
                        </span>
                        <p className="text-xs text-slate-600 leading-normal">
                          {config.maintenanceMode
                            ? "Studios and guest visitors will encounter a maintenance placeholder screen. API traffic is blocked."
                            : "Platform is accepting uploads, processing AI indexes, and sharing public gallery connections."}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 self-end sm:self-auto cursor-pointer">
                      <Toggle
                        enabled={config.maintenanceMode}
                        onChange={() => handleToggle("maintenanceMode")}
                      />
                    </div>
                  </div>

                  {/* Grid list feature toggles */}
                  <div className="space-y-4 pt-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-450">Global Feature Flags</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
                      {[
                        {
                          label: "AI Face Recognition Search",
                          sub: "Perform neural scanning on uploaded event images",
                          field: "enableFaceSearch",
                          icon: <Sparkles size={16} />
                        },
                        {
                          label: "Automatic Face Indexing",
                          sub: "Index new uploads for facial recognition automatically",
                          field: "enableFaceIndexing",
                          icon: <Database size={16} />
                        },
                        {
                          label: "Duplicate Photo Detection",
                          sub: "Block exact binary duplicates from uploading",
                          field: "enableDuplicates",
                          icon: <HardDrive size={16} />
                        },
                        {
                          label: "Stripe Subscriptions & Upgrades",
                          sub: "Enable direct automated subscription processing",
                          field: "enableBilling",
                          icon: <Sliders size={16} />
                        },
                        {
                          label: "Public Galleries & Guest Pages",
                          sub: "Allows guest visitors to access sharing pages",
                          field: "enablePublicGalleries",
                          icon: <Image size={16} />
                        },
                        {
                          label: "Studio Team Member Invites",
                          sub: "Allows studio owners to recruit sub-staff accounts",
                          field: "enableTeamInvites",
                          icon: <UserCheck2 size={16} />
                        },
                      ].map((feat) => (
                        <div
                          key={feat.field}
                          className="flex items-center justify-between border border-slate-200 rounded-2xl px-5 py-4 transition bg-white hover:border-slate-350 hover:shadow-sm"
                        >
                          <div className="flex gap-3.5 items-start pr-3">
                            <span className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-500 shrink-0 mt-0.5">
                              {feat.icon}
                            </span>
                            <div className="space-y-1">
                              <span className="text-sm font-bold text-slate-900 block leading-tight">{feat.label}</span>
                              <span className="text-xs text-slate-500 leading-normal block">{feat.sub}</span>
                            </div>
                          </div>
                          <div className="shrink-0 ml-auto cursor-pointer">
                            <Toggle
                              enabled={config[feat.field]}
                              onChange={() => handleToggle(feat.field)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Actions Bar */}
            <div className="flex justify-end pt-5  border-slate-150">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3.5 rounded-xl font-bold transition text-sm disabled:opacity-50 cursor-pointer shadow-md"
              >
                <Save size={16} className={isSaving ? "animate-pulse" : ""} />
                {isSaving ? "Saving Configs..." : "Save System Settings"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const UserCheck2 = ({ size, className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size || "24"}
    height={size || "24"}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <polyline points="16 11 18 13 22 9" />
  </svg>
);

export default Settings;