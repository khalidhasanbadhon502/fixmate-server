"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";

export default function CustomerDashboardPage() {
  const { user, token, apiUrl } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [payingId, setPayingId] = useState(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [bRes, pRes] = await Promise.all([
        fetch(`${apiUrl}/api/bookings/customer`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${apiUrl}/api/payments/customer`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
      ]);
      if (bRes.ok) setBookings(await bRes.json());
      if (pRes.ok) setPayments(await pRes.json());
    } catch {
      toast.error("Failed to load customer dashboard data");
    } finally {
      setLoading(false);
    }
  }, [token, apiUrl]);

  useEffect(() => {
    if (user?.role === "customer") loadData();
  }, [user, loadData]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      const res = await fetch(`${apiUrl}/api/bookings/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast.success("Booking cancelled");
      setCancelTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePayNow = async (booking) => {
    setPayingId(booking._id);
    try {
      const res = await fetch(`${apiUrl}/api/payments/create-checkout-session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookingId: booking._id }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.message || "Failed to start Stripe checkout");
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message);
      setPayingId(null);
    }
  };

  if (user && user.role !== "customer") {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-amber-700">
        Access restricted to Customer accounts.
      </div>
    );
  }

  const totalRequests = bookings.length;
  const activeJobs = bookings.filter((b) =>
    ["requested", "accepted", "in-progress"].includes(b.status)
  ).length;
  const completedJobs = bookings.filter((b) => b.status === "completed").length;

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs uppercase text-slate-400 font-semibold">Total Requests</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalRequests}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs uppercase text-slate-400 font-semibold">Active Jobs</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{activeJobs}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs uppercase text-slate-400 font-semibold">Completed Jobs</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{completedJobs}</p>
        </div>
      </div>

      {/* My Bookings */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">My Bookings</h2>
        {loading ? (
          <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
        ) : bookings.length === 0 ? (
          <p className="text-sm text-slate-500">No repair requests submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{b.serviceTitle}</td>
                    <td className="py-3.5 px-4 text-slate-600">{b.preferredDate}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      ${b.finalAmount ?? b.basePrice}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          b.paymentStatus === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4 text-right space-x-2">
                      {b.status === "requested" && (
                        <button
                          onClick={() => setCancelTarget(b)}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      {b.status === "completed" && b.paymentStatus === "unpaid" && (
                        <button
                          disabled={payingId === b._id}
                          onClick={() => handlePayNow(b)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                        >
                          {payingId === b._id ? "Redirecting..." : "Pay Now"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Payment History</h2>
        {payments.length === 0 ? (
          <p className="text-sm text-slate-500">No completed payments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 pl-4">Paid At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{p.serviceTitle}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-700">${p.amount}</td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-600">{p.transactionId}</td>
                    <td className="py-3.5 pl-4 text-slate-500">
                      {p.paidAt ? new Date(p.paidAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Cancel Booking Request?</h3>
            <p className="text-sm text-slate-600">
              Are you sure you want to cancel your request for <strong>{cancelTarget.serviceTitle}</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium cursor-pointer"
              >
                Keep Request
              </button>
              <button
                onClick={confirmCancel}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 cursor-pointer"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}