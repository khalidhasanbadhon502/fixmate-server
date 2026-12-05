"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, token } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundErr, setNotFoundErr] = useState(false);

  const [customerPhone, setCustomerPhone] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.phone) setCustomerPhone(user.phone);
    if (user?.area) setAddress(user.area);
  }, [user]);

  useEffect(() => {
    if (!id) return;
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/services/${id}`, { cache: "no-store" });
        if (!res.ok) {
          setNotFoundErr(true);
          return;
        }
        const data = await res.json();
        setService(data);
      } catch {
        setNotFoundErr(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user || !token) {
      toast.error("Please sign in as a customer to request a repair.");
      router.push("/sign-in");
      return;
    }
    if (user.role !== "customer") {
      toast.error("Only customers can submit repair requests.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serviceId: service._id,
          customerPhone,
          problemDescription,
          preferredDate,
          address,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create repair request");

      toast.success("Repair request submitted! Status: requested.");
      router.push("/dashboard/customer");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="h-80 bg-white border border-slate-200 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (notFoundErr || !service) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-4">
        <div className="max-w-3xl mx-auto text-center bg-white border border-slate-200 rounded-2xl p-10 shadow-2xs">
          <h1 className="text-2xl font-bold text-slate-900">Service Not Found</h1>
          <p className="text-sm text-slate-600 mt-2">
            This service may be unapproved, unavailable, or removed.
          </p>
          <Link
            href="/services"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Back to Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Service Details */}
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
          <img
            src={service.image || "https://placehold.co/800x450?text=FixMate+Service"}
            alt={service.title}
            className="w-full h-64 object-cover bg-slate-100"
          />
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                {service.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                {service.serviceMode}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                Est. {service.estimatedDuration || "1-2 hours"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{service.title}</h1>
            <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Base Price</span>
                <span className="text-lg font-bold text-slate-900">${service.basePrice}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Technician</span>
                <span className="font-semibold text-slate-800">{service.technicianName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Service Area</span>
                <span className="font-semibold text-slate-800">{service.serviceArea}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Request Repair Booking Form */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 h-fit shadow-2xs">
          <h2 className="text-xl font-bold text-slate-900">Request Repair</h2>
          <p className="text-xs text-slate-500 mt-1">
            Payment is only required after the technician completes your repair job.
          </p>

          <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+880 17..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Preferred Date
              </label>
              <input
                type="date"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Service Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, road, area"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Problem Description
              </label>
              <textarea
                rows={3}
                required
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Describe the issue clearly..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 shadow-xs transition cursor-pointer"
            >
              {submitting ? "Sending Request..." : "Submit Repair Request"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}