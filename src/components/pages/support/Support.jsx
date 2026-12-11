import { useState, useMemo, useRef, useEffect } from "react";
import StatsCard from "../../ui/StatsCard";
import {
    LifeBuoy,
    MessageSquare,
    Clock,
    CheckCircle,
    Search,
    Filter,
    User,
    Send,
    Bookmark,
    ChevronRight,
    UserCheck,
    Tag,
    AlertCircle,
    Plus,
    Trash2,
    ArrowLeft,
} from "lucide-react";

const INITIAL_TICKETS = [
    {
        id: 101,
        studio: "Pixel Studio",
        subject: "Face Recognition scanning is slow",
        category: "Face recognition issue",
        priority: "High",
        status: "Open",
        createdDate: "3 hours ago",
        assignedTo: "Sarah Jenkins",
        messages: [
            { id: 1, sender: "studio", text: "Hey! The face recognition scanning for our recent event 'Ayesha Wedding' is taking too long. It is stuck at 42%.", time: "3 hours ago" },
            { id: 2, sender: "admin", text: "Hello! We are looking into this right now. Our AI engine reports minor latency. Let us check the queue.", time: "2 hours ago" },
            { id: 3, sender: "studio", text: "Please expedite, clients are waiting for photos.", time: "1 hour ago" },
        ],
        notes: [
            { id: 1, text: "AI engine queue was restarted. Scan is back on track.", date: "30 mins ago", author: "Sarah" },
        ],
    },
    {
        id: 102,
        studio: "Royal Photography",
        subject: "S3 Upload failed for high res images",
        category: "Upload issue",
        priority: "High",
        status: "In Progress",
        createdDate: "1 day ago",
        assignedTo: "Alex Rivera",
        messages: [
            { id: 1, sender: "studio", text: "Hi team, uploading large files (> 50MB) throws a network timeout error on the AWS storage block.", time: "1 day ago" },
        ],
        notes: [],
    },
    {
        id: 103,
        studio: "Dream Lens",
        subject: "Enterprise custom rate invoice query",
        category: "Billing",
        priority: "Medium",
        status: "Open",
        createdDate: "2 days ago",
        assignedTo: "Unassigned",
        messages: [
            { id: 1, sender: "studio", text: "Can we adjust the invoice cycle to start on the 10th of every month rather than the 1st?", time: "2 days ago" },
        ],
        notes: [],
    },
    {
        id: 104,
        studio: "Wedding Masters",
        subject: "Reset credentials for sub-account staff",
        category: "Account access",
        priority: "Low",
        status: "Resolved",
        createdDate: "3 days ago",
        assignedTo: "Mike Chen",
        messages: [
            { id: 1, sender: "studio", text: "Could you reset the login credentials for team member David?", time: "3 days ago" },
            { id: 2, sender: "admin", text: "We have triggered a password reset email to David. Please check junk/spam folders.", time: "2 days ago" },
            { id: 3, sender: "studio", text: "Thanks, he got it!", time: "1 day ago" },
        ],
        notes: [
            { id: 1, text: "Verified credentials and re-sent standard invitation link.", date: "2 days ago", author: "Mike" },
        ],
    },
];

const SUPPORT_AGENTS = ["Unassigned", "Sarah Jenkins", "Alex Rivera", "Mike Chen", "Dave Miller"];

const QUICK_REPLIES = [
    { id: 1, title: "S3 Upload Resolved", text: "Hi there, the storage provider is fully active. Please try uploading again. Let us know if you face further issues!" },
    { id: 2, title: "Need Event ID", text: "Hello! Could you please provide the Event ID or URL link so we can locate the exact event node and troubleshoot?" },
    { id: 3, title: "Face Scanning Cleared", text: "Hello, we have restarted the face recognition scanning queue for your account. The scans should complete within the next few minutes." },
    { id: 4, title: "Billing Cycle Adjusted", text: "Hi, we have manually overridden the invoice billing cycle start date as requested. Your next billing date is updated!" },
];


const Support = () => {
    const [tickets, setTickets] = useState(INITIAL_TICKETS);
    const [selectedTicketId, setSelectedTicketId] = useState(INITIAL_TICKETS[0]?.id || null);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [isMobileDetailView, setIsMobileDetailView] = useState(false);

    const [replyText, setReplyText] = useState("");
    const [newInternalNote, setNewInternalNote] = useState("");
    const [activeSubTab, setActiveSubTab] = useState("chat");

    const chatEndRef = useRef(null);

    const activeTicket = useMemo(() => {
        return tickets.find((t) => t.id === selectedTicketId) || null;
    }, [tickets, selectedTicketId]);

    useEffect(() => {
        if (chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [activeTicket?.messages, activeSubTab]);

    const handleSendReply = (e) => {
        e.preventDefault();
        if (!replyText.trim() || !activeTicket) return;

        setTickets((prev) =>
            prev.map((t) => {
                if (t.id === activeTicket.id) {
                    return {
                        ...t,
                        messages: [
                            ...t.messages,
                            {
                                id: Date.now(),
                                sender: "admin",
                                text: replyText,
                                time: "Just now",
                            },
                        ],
                    };
                }
                return t;
            })
        );
        setReplyText("");
    };

    const handleAddNote = (e) => {
        e.preventDefault();
        if (!newInternalNote.trim() || !activeTicket) return;

        setTickets((prev) =>
            prev.map((t) => {
                if (t.id === activeTicket.id) {
                    return {
                        ...t,
                        notes: [
                            ...t.notes,
                            {
                                id: Date.now(),
                                text: newInternalNote,
                                date: "Just now",
                                author: "Admin",
                            },
                        ],
                    };
                }
                return t;
            })
        );
        setNewInternalNote("");
    };

    const handleDeleteNote = (ticketId, noteId) => {
        setTickets((prev) =>
            prev.map((t) => {
                if (t.id === ticketId) {
                    return {
                        ...t,
                        notes: t.notes.filter((n) => n.id !== noteId),
                    };
                }
                return t;
            })
        );
    };

    const handleUpdateStatus = (ticketId, nextStatus) => {
        setTickets((prev) =>
            prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t))
        );
    };

    const handleAssignAgent = (ticketId, agentName) => {
        setTickets((prev) =>
            prev.map((t) => (t.id === ticketId ? { ...t, assignedTo: agentName } : t))
        );
    };

    const handleInsertTemplate = (text) => {
        setReplyText((prev) => (prev ? prev + "\n" + text : text));
    };


    const filteredTickets = useMemo(() => {
        return tickets.filter((t) => {
            const matchesSearch =
                t.studio.toLowerCase().includes(search.toLowerCase()) ||
                t.subject.toLowerCase().includes(search.toLowerCase()) ||
                t.id.toString().includes(search);

            const matchesCategory = categoryFilter === "All" || t.category === categoryFilter;
            const matchesPriority = priorityFilter === "All" || t.priority === priorityFilter;
            const matchesStatus = statusFilter === "All" || t.status === statusFilter;

            return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
        });
    }, [tickets, search, categoryFilter, priorityFilter, statusFilter]);


    return (
        <div className="p-8 mx-auto space-y-6 animate-fadeIn">
            <div>
                <h2 className="text-3xl font-extrabold text-slate-900">Support & Help Desk</h2>
                <p className="text-sm text-slate-500 mt-1">Resolve studio tickets, assign agents, chat with users, and audit response times</p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Tickets"
                    value={String(tickets.length)}
                    subtitle="lifetime submissions"
                    icon={<LifeBuoy size={24} className="text-indigo-600" />}
                />
                <StatsCard
                    title="Open Tickets"
                    value={String(tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length)}
                    subtitle="require action"
                    change="Urgent"
                    icon={<MessageSquare size={24} className="text-amber-600" />}
                />
                <StatsCard
                    title="Avg Response Time"
                    value="1.8 hrs"
                    subtitle="last 30 days"
                    change="-12%"
                    positive={true}
                    icon={<Clock size={24} className="text-purple-600" />}
                />
                <StatsCard
                    title="Tickets Resolved"
                    value={String(tickets.filter((t) => t.status === "Resolved" || t.status === "Closed").length)}
                    subtitle="92% closure rate"
                    change="+4%"
                    positive={true}
                    icon={<CheckCircle size={24} className="text-emerald-600" />}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`lg:col-span-1 bg-white border border-slate-200 rounded-2xl flex flex-col h-[650px] shadow-sm overflow-hidden ${isMobileDetailView ? "hidden lg:flex" : "flex"}`}>
                    {/* Header & filters */}
                    <div className="p-4 border-b border-slate-200 space-y-3 bg-slate-50/50">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search ticket, studio, ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                            />
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="border border-slate-200 bg-white rounded-lg px-2 py-1 text-[10px] font-bold text-slate-600 outline-none"
                            >
                                <option value="All">Category</option>
                                <option value="Billing">Billing</option>
                                <option value="Upload issue">Uploads</option>
                                <option value="Face recognition issue">AI Face</option>
                                <option value="Account access">Access</option>
                            </select>

                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                className="border border-slate-200 bg-white rounded-lg px-2 py-1 text-[10px] font-bold text-slate-600 outline-none"
                            >
                                <option value="All">Priority</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="border border-slate-200 bg-white rounded-lg px-2 py-1 text-[10px] font-bold text-slate-600 outline-none"
                            >
                                <option value="All">Status</option>
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                                <option value="Closed">Closed</option>
                            </select>
                        </div>
                    </div>

                    {/* Ticket items list container */}
                    <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                        {filteredTickets.length === 0 ? (
                            <div className="p-8 text-center text-slate-400 text-xs">
                                No tickets matching criteria found.
                            </div>
                        ) : (
                            filteredTickets.map((ticket) => {
                                const isActive = ticket.id === selectedTicketId;
                                const statusColors = {
                                    Open: "bg-red-50 text-red-700 border-red-200",
                                    "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
                                    Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
                                    Closed: "bg-slate-100 text-slate-500 border-slate-200",
                                };
                                const priorityColors = {
                                    High: "text-red-500 bg-red-50",
                                    Medium: "text-amber-500 bg-amber-50",
                                    Low: "text-slate-500 bg-slate-50",
                                };
                                return (
                                    <button
                                        key={ticket.id}
                                        onClick={() => {
                                            setSelectedTicketId(ticket.id);
                                            setIsMobileDetailView(true);
                                        }}
                                        className={`w-full text-left p-4 hover:bg-slate-50 transition flex items-start justify-between gap-3 border-l-4 ${isActive ? "bg-indigo-50/50 border-l-indigo-600" : "border-l-transparent"
                                            }`}
                                    >
                                        <div className="space-y-1.5 flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-extrabold text-slate-400">#{ticket.id}</span>
                                                <span className="text-xs font-bold text-slate-800 truncate">{ticket.studio}</span>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-900 truncate leading-tight">{ticket.subject}</p>
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                                    {ticket.category}
                                                </span>
                                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${priorityColors[ticket.priority]}`}>
                                                    {ticket.priority}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end shrink-0 gap-1.5">
                                            <span className="text-[9px] text-slate-400">{ticket.createdDate}</span>
                                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${statusColors[ticket.status]}`}>
                                                {ticket.status}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right Pane: Conversation & Manager Workspace */}
                <div className={`lg:col-span-2 bg-white border border-slate-200 rounded-2xl flex flex-col h-[650px] shadow-sm overflow-hidden ${!isMobileDetailView ? "hidden lg:flex" : "flex"}`}>
                    {activeTicket ? (
                        <>
                            {/* Back to tickets button for mobile view */}
                            <div className="lg:hidden px-4 pt-4 pb-2 border-b border-slate-100 bg-slate-50/50 flex items-center">
                                <button
                                    onClick={() => setIsMobileDetailView(false)}
                                    className="flex items-center gap-1.5 text-xs text-indigo-600 font-extrabold hover:text-indigo-800 transition cursor-pointer"
                                >
                                    <ArrowLeft size={14} />
                                    Back to Ticket List
                                </button>
                            </div>

                            {/* Header Info */}
                            <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-extrabold">#{activeTicket.id}</span>
                                        <h3 className="font-extrabold text-slate-900 text-sm leading-snug">{activeTicket.subject}</h3>
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        Studio: <span className="font-bold text-slate-700">{activeTicket.studio}</span> • Category: <span className="font-semibold text-slate-700">{activeTicket.category}</span>
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {/* Agent assigner select */}
                                    <div className="flex flex-col">
                                        <label className="text-[9px] font-extrabold text-slate-400 uppercase">Assigned To</label>
                                        <select
                                            value={activeTicket.assignedTo}
                                            onChange={(e) => handleAssignAgent(activeTicket.id, e.target.value)}
                                            className="border border-slate-200 bg-white rounded-lg px-2.5 py-1 text-xs font-bold text-slate-600 outline-none"
                                        >
                                            {SUPPORT_AGENTS.map((agent) => (
                                                <option key={agent} value={agent}>{agent}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Status select */}
                                    <div className="flex flex-col">
                                        <label className="text-[9px] font-extrabold text-slate-400 uppercase">Ticket Status</label>
                                        <select
                                            value={activeTicket.status}
                                            onChange={(e) => handleUpdateStatus(activeTicket.id, e.target.value)}
                                            className="border border-slate-200 bg-white rounded-lg px-2.5 py-1 text-xs font-bold text-slate-600 outline-none"
                                        >
                                            <option value="Open">Open</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                            <option value="Closed">Closed</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Navigation tabs inside workspace (Chat vs Internal Notes) */}
                            <div className="flex border-b border-slate-100 px-4 bg-slate-50/20">
                                <button
                                    onClick={() => setActiveSubTab("chat")}
                                    className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${activeSubTab === "chat"
                                        ? "border-indigo-600 text-indigo-600"
                                        : "border-transparent text-slate-500 hover:text-slate-700"
                                        }`}
                                >
                                    Conversation History
                                </button>
                                <button
                                    onClick={() => setActiveSubTab("notes")}
                                    className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 relative ${activeSubTab === "notes"
                                        ? "border-indigo-600 text-indigo-600"
                                        : "border-transparent text-slate-500 hover:text-slate-700"
                                        }`}
                                >
                                    Internal Admin Notes
                                    {activeTicket.notes?.length > 0 && (
                                        <span className="w-4.5 h-4.5 bg-indigo-600 text-[9px] text-white font-extrabold flex items-center justify-center rounded-full scale-75">
                                            {activeTicket.notes.length}
                                        </span>
                                    )}
                                </button>
                            </div>

                            {/* Scrollable workspace content */}
                            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/30">

                                {/* SUB TAB: Conversation chat stream */}
                                {activeSubTab === "chat" && (
                                    <div className="space-y-4">
                                        {activeTicket.messages.map((msg) => {
                                            const isAdmin = msg.sender === "admin";
                                            return (
                                                <div key={msg.id} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
                                                    <div className={`max-w-[80%] rounded-2xl p-3 shadow-sm border ${isAdmin
                                                        ? "bg-indigo-600 border-indigo-600 text-white rounded-tr-none"
                                                        : "bg-white border-slate-200 text-slate-800 rounded-tl-none"
                                                        }`}>
                                                        <div className="flex items-center justify-between gap-6 mb-1">
                                                            <span className={`text-[9px] font-extrabold uppercase ${isAdmin ? "text-indigo-200" : "text-indigo-600"}`}>
                                                                {isAdmin ? activeTicket.assignedTo : activeTicket.studio}
                                                            </span>
                                                            <span className="text-[9px] opacity-60">{msg.time}</span>
                                                        </div>
                                                        <p className="text-xs leading-normal font-medium whitespace-pre-wrap">{msg.text}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={chatEndRef} />
                                    </div>
                                )}

                                {/* SUB TAB: Internal Notes */}
                                {activeSubTab === "notes" && (
                                    <div className="space-y-4">
                                        {activeTicket.notes?.length === 0 ? (
                                            <p className="text-center text-slate-400 text-xs py-8">
                                                No internal admin notes saved for this ticket. These are not visible to the studio.
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {activeTicket.notes.map((note) => (
                                                    <div key={note.id} className="p-3 bg-amber-50/50 border border-amber-200/50 rounded-xl relative group">
                                                        <div className="flex justify-between items-center mb-1">
                                                            <span className="text-[10px] font-bold text-amber-700">{note.author}</span>
                                                            <span className="text-[10px] text-slate-400">{note.date}</span>
                                                        </div>
                                                        <p className="text-xs text-slate-700">{note.text}</p>

                                                        <button
                                                            onClick={() => handleDeleteNote(activeTicket.id, note.id)}
                                                            className="absolute top-2.5 right-2.5 p-1 text-slate-400 hover:text-red-500 rounded hidden group-hover:block transition"
                                                            title="Delete Note"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <form onSubmit={handleAddNote} className="pt-3 border-t border-slate-100 space-y-2">
                                            <textarea
                                                value={newInternalNote}
                                                onChange={(e) => setNewInternalNote(e.target.value)}
                                                placeholder="Write a private internal note (e.g. Server queue restarted, customer needs billing callback)..."
                                                rows="3"
                                                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none bg-white focus:border-indigo-500"
                                                required
                                            />
                                            <button
                                                type="submit"
                                                className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2 rounded-xl text-xs transition"
                                            >
                                                Add Internal Note
                                            </button>
                                        </form>
                                    </div>
                                )}
                            </div>

                            {/* Bottom Send message box / editor (only active for Chat Tab) */}
                            {activeSubTab === "chat" && (
                                <div className="p-4 border-t border-slate-200 bg-white space-y-3">
                                    {/* Quick templates wrapper */}
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                            <Bookmark size={12} /> Templates:
                                        </span>
                                        {QUICK_REPLIES.map((reply) => (
                                            <button
                                                key={reply.id}
                                                type="button"
                                                onClick={() => handleInsertTemplate(reply.text)}
                                                className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded text-[10px] text-slate-600 font-bold transition"
                                            >
                                                {reply.title}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Text send editor */}
                                    <form onSubmit={handleSendReply} className="flex gap-2">
                                        <input
                                            type="text"
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                            placeholder="Type your support message..."
                                            className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-xs outline-none focus:border-indigo-500 bg-slate-50 focus:bg-white transition"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-xl transition shadow-sm"
                                        >
                                            <Send size={15} />
                                        </button>
                                    </form>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                            <div className="p-4 bg-slate-50 rounded-full mb-3 text-slate-300">
                                <LifeBuoy size={48} className="animate-spin" style={{ animationDuration: "12s" }} />
                            </div>
                            <h3 className="font-bold text-slate-800 text-sm">No ticket selected</h3>
                            <p className="text-xs text-slate-500 mt-1">Select a ticket from the left panel list to resolve support chat queries.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Support;
