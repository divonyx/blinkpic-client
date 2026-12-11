import { useState, useEffect, useMemo } from "react";
import DataTable from "../../ui/DataTable";
import Pagination from "../../ui/Pagination";
import Modal from "../../ui/Modal";
import DeleteConfirmModal from "../../ui/DeleteConfirmModal";
import contactServices from "../../redux/services/adminServices/contactServices";
import {
    Mail, Phone, MapPin, Building, Trash2,
    Eye, Search, CheckCircle,
} from "lucide-react";

const Contact = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedContact, setSelectedContact] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [contactToDelete, setContactToDelete] = useState(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [toast, setToast] = useState("");
    const itemsPerPage = 5;

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 3000);
    };

    const fetchContacts = async () => {
        setLoading(true);
        try {
            const res = await contactServices.getAllContacts();
            if (res.success) {
                setContacts(res.data || []);
            }
        } catch (error) {
            showToast(error.response?.data?.message || "Failed to fetch contact inquiries");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    const handleConfirmDelete = async () => {
        if (!contactToDelete) return;
        try {
            const res = await contactServices.deleteContact(contactToDelete._id);
            if (res.success) {
                showToast("Inquiry deleted successfully!");
                setContacts(prev => prev.filter(c => c._id !== contactToDelete._id));
            }
        } catch (error) {
            showToast(error.response?.data?.message || "Failed to delete inquiry");
        }
    };

    const filteredContacts = useMemo(() => {
        return contacts.filter(c => {
            const query = search.toLowerCase();
            return (
                c.name.toLowerCase().includes(query) ||
                c.email.toLowerCase().includes(query) ||
                c.studioName.toLowerCase().includes(query) ||
                c.message.toLowerCase().includes(query)
            );
        });
    }, [contacts, search]);

    const todaysInquiries = useMemo(() => {
        const today = new Date().toDateString();
        return contacts.filter(c => new Date(c.createdAt).toDateString() === today).length;
    }, [contacts]);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedContacts = useMemo(() => {
        return filteredContacts.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredContacts, startIndex]);

    const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);

    const columns = [
        {
            header: "Sender Details",
            accessor: "name",
            cellClassName: "font-semibold text-slate-900",
            render: (row) => (
                <div>
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <span className="text-xs text-indigo-600 font-medium block">{row.email}</span>
                    <span className="text-xs text-slate-400 block mt-0.5">
                        Submitted: {new Date(row.createdAt).toLocaleString()}
                    </span>
                </div>
            ),
        },
        {
            header: "Studio / Company",
            accessor: "studioName",
            render: (row) => (
                <div>
                    <p className="text-sm font-semibold text-slate-800">{row.studioName}</p>
                    <span className="text-xs text-slate-500 font-mono">{row.phone}</span>
                </div>
            ),
        },
        {
            header: "Address",
            accessor: "address",
            render: (row) => (
                <p className="text-xs text-slate-600 truncate max-w-[200px]" title={row.address}>
                    {row.address}
                </p>
            ),
        },
        {
            header: "Message Description",
            accessor: "message",
            render: (row) => (
                <p className="text-xs text-slate-600 truncate max-w-[250px]" title={row.message}>
                    {row.message}
                </p>
            ),
        },
        {
            header: "Actions",
            accessor: "actions",
            align: "right",
            render: (row) => (
                <div className="flex items-center justify-end gap-1.5">
                    <button
                        onClick={() => {
                            setSelectedContact(row);
                            setIsDetailOpen(true);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                        title="View Details"
                    >
                        <Eye size={15} />
                    </button>

                    <button
                        onClick={() => {
                            setContactToDelete(row);
                            setIsDeleteOpen(true);
                        }}
                        className="p-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Archive Inquiry"
                    >
                        <Trash2 size={15} />
                    </button>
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
                <h2 className="text-3xl font-extrabold text-slate-900">Contact Inquiries</h2>
                <p className="text-sm text-slate-500 mt-1">Manage and view messages submitted from the landing page</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Inquiry List</h2>
                        </div>

                        {/* <div className="flex flex-col sm:flex-row items-center gap-3">
                            <div className="relative w-full sm:w-80">
                                <input
                                    type="text"
                                    placeholder="Search by name, email, studio or message..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                                />
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                        </div> */}
                    </div>
                </div>

                {loading ? (
                    <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        data={paginatedContacts}
                        emptyStateMessage={
                            <div className="py-12 text-center flex flex-col items-center justify-center">
                                <span className="p-3 rounded-full bg-slate-100 text-slate-400 mb-3">
                                    <Search size={24} />
                                </span>
                                <p className="font-semibold text-slate-900">No inquiries found</p>
                            </div>
                        }
                    />
                )}
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => setCurrentPage(page)}
                    itemName="inquiries"
                    currentCount={paginatedContacts.length}
                    totalCount={filteredContacts.length}
                />
            </div>

            <Modal
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                title="Inquiry Details"
                maxWidth="max-w-lg"
            >
                {selectedContact && (
                    <div className="space-y-6">
                        <div className="p-2 md:p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex items-start gap-2.5">
                                    <Building size={16} className="text-slate-400 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Studio Name</span>
                                        <span className="text-xs font-bold text-slate-800">{selectedContact.studioName}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5">
                                    <Mail size={16} className="text-slate-400 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                                        <a
                                            href={`mailto:${selectedContact.email}`}
                                            className="text-xs font-bold text-indigo-600 hover:underline">
                                            {selectedContact.email}
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5">
                                    <Phone size={16} className="text-slate-400 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number</span>
                                        <span className="text-xs font-bold text-slate-800">{selectedContact.phone}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5">
                                    <MapPin size={16} className="text-slate-400 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Address</span>
                                        <span className="text-xs font-bold text-slate-800 block leading-relaxed">{selectedContact.address}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 bg-indigo-50/20 border border-indigo-100/50 rounded-2xl">
                            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap break-words font-medium">
                                {selectedContact.message}
                            </p>
                        </div>

                        <div className="w-full flex justify-end gap-3 pt-2">
                            <button
                                onClick={() => setIsDetailOpen(false)}
                                className="px-5 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    setIsDetailOpen(false);
                                    setContactToDelete(selectedContact);
                                    setIsDeleteOpen(true);
                                }}
                                className="px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition flex items-center gap-1 cursor-pointer"
                            >
                                <Trash2 size={13} />
                                Delete Inquiry
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <DeleteConfirmModal
                isOpen={isDeleteOpen}
                onClose={() => {
                    setIsDeleteOpen(false);
                    setContactToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                itemName={contactToDelete ? `the inquiry from "${contactToDelete.name}"` : "this inquiry"}
            />
        </div>
    );
};

export default Contact;