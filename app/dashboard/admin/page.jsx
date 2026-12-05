"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";

export default function AdminDashboardPage() {
  const { user, token, apiUrl } = useAuth();

  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [uRes, sRes, bRes, pRes] = await Promise.all([
        fetch(`${apiUrl}/api/admin/users`, { headers, cache: "no-store" }),
        fetch(`${apiUrl}/api/admin/services`, { headers, cache: "no-store" }),
        fetch(`${apiUrl}/api/admin/bookings`, { headers, cache: "no-store" }),
        fetch(`${apiUrl}/api/admin/payments`, { headers, cache: "no-store" }),
      ]);
      if (uRes.ok) setUsers(await uRes.json());
      if (sRes.ok) setServices(await sRes.json());
      if (bRes.ok) setBookings(await bRes.json());
      if (pRes.ok) {
        const pData = await pRes.json();
        setPayments(pData.payments || []);
        setTotalRevenue(Number(pData.totalRevenue || 0));
      }
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [token, apiUrl]);

  useEffect(() => {
    if (user?.role === "admin") loadAdminData();
  }, [user, loadAdminData]);

  const handleRoleChange = async (targetUserId, newRole) => {
    try {
      const res = await fetch(`${apiUrl}/api/admin/users/${targetUserId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update role");
      toast.success("User role updated");
      loadAdminData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleApproval = async (serviceId, approvalStatus) => {
    try {
      const res = await fetch(`${apiUrl}/api/admin/services/${serviceId}/approval`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ approvalStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update approval");
      toast.success(`Service ${approvalStatus}`);
      loadAdminData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (user && user.role !== "admin") {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-amber-700">
        Access restricted to Admin accounts.
      </div>
    );
  }

  const totalUsers = users.length;
  const totalTechnicians = users.filter((u) => u.role === "technician").length;
  const pendingServicesCount = services.filter((s) => s.approvalStatus === "pending").length;

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs uppercase text-slate-400 font-semibold">Total Users</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalUsers}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs uppercase text-slate-400 font-semibold">Total Technicians</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalTechnicians}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs uppercase text-slate-400 font-semibold">Pending Services</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{pendingServicesCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs uppercase text-slate-400 font-semibold">Total Revenue</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">${totalRevenue.toFixed(2)}</p>
        </div>
      </div>

      {/* Manage Users */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Manage Users</h2>
        {loading ? (
          <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Current Role</th>
                  <th className="py-3 pl-4 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u.email === user?.email;
                  return (
                    <tr key={u._id}>
                      <td className="py-3.5 pr-4 font-semibold text-slate-900">{u.name}</td>
                      <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 uppercase">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        {isSelf ? (
                          <span className="text-xs text-slate-400">Self (Protected)</span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                          >
                            <option value="customer">customer</option>
                            <option value="technician">technician</option>
                            <option value="admin">admin</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Service Approval */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Service Approval</h2>
        {loading ? (
          <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
        ) : services.length === 0 ? (
          <p className="text-sm text-slate-500">No services found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Technician</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((s) => (
                  <tr key={s._id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{s.title}</td>
                    <td className="py-3.5 px-4 text-slate-600">{s.technicianName}</td>
                    <td className="py-3.5 px-4">${s.basePrice}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                        {s.approvalStatus}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4 text-right space-x-2">
                      <button
                        onClick={() => handleApproval(s._id, "approved")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApproval(s._id, "rejected")}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All Bookings */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">All Bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="text-sm text-slate-500">No bookings recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Technician</th>
                  <th className="py-3 px-4">Job Status</th>
                  <th className="py-3 pl-4">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{b.serviceTitle}</td>
                    <td className="py-3.5 px-4 text-slate-600">{b.customerEmail}</td>
                    <td className="py-3.5 px-4 text-slate-600">{b.technicianEmail}</td>
                    <td className="py-3.5 px-4">{b.status}</td>
                    <td className="py-3.5 pl-4 font-medium">{b.paymentStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transactions History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Transactions History</h2>
        {payments.length === 0 ? (
          <p className="text-sm text-slate-500">No transactions completed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 pl-4">Transaction ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{p.serviceTitle}</td>
                    <td className="py-3.5 px-4 text-slate-600">{p.customerEmail}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-700">${p.amount}</td>
                    <td className="py-3.5 pl-4 font-mono text-xs text-slate-500">{p.transactionId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}