"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function ServicesContent() {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [serviceMode, setServiceMode] = useState("all");
  const [sort, setSort] = useState("latest");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (category !== "all") params.set("category", category);
        if (serviceMode !== "all") params.set("serviceMode", serviceMode);
        if (sort) params.set("sort", sort);

        const res = await fetch(`${API_URL}/api/services?${params.toString()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setServices(Array.isArray(data) ? data : []);
        }
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchServices, 200);
    return () => clearTimeout(timer);
  }, [search, category, serviceMode, sort]);

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Service Catalog
          </span>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">Browse Repair Services</h1>
          <p className="text-sm text-slate-600 mt-1">
            Search, filter, and sort approved repair services directly from our catalog.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-8 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or category..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Categories</option>
            <option value="Smartphones & Tablets">Smartphones &amp; Tablets</option>
            <option value="Laptops & PCs">Laptops &amp; PCs</option>
            <option value="Home Appliances">Home Appliances</option>
            <option value="AC & Cooling">AC &amp; Cooling</option>
          </select>

          <div className="flex gap-2">
            <select
              value={serviceMode}
              onChange={(e) => setServiceMode(e.target.value)}
              className="w-1/2 px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Modes</option>
              <option value="Home Visit">Home Visit</option>
              <option value="Workshop">Workshop</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-1/2 px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="latest">Latest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 animate-pulse">
                <div className="h-44 bg-slate-200 rounded-xl" />
                <div className="h-5 bg-slate-200 rounded w-2/3" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
            <p className="text-slate-900 font-semibold text-lg">No matching approved services found.</p>
            <p className="text-sm text-slate-500 mt-1">
              Try clearing your search input or selecting a different category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service._id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-200 transition flex flex-col"
              >
                <img
                  src={service.image || "https://placehold.co/600x400?text=FixMate+Service"}
                  alt={service.title}
                  className="w-full h-44 object-cover bg-slate-100"
                />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                        {service.category}
                      </span>
                      <span className="text-slate-500 font-medium">{service.serviceMode}</span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">{service.title}</h2>
                    <p className="text-sm text-slate-600 line-clamp-2 mt-1">{service.description}</p>
                    <p className="text-xs text-slate-500 mt-2.5">
                      Technician:{" "}
                      <span className="font-semibold text-slate-700">{service.technicianName}</span> •{" "}
                      {service.serviceArea}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block">Base Price</span>
                      <span className="text-base font-bold text-slate-900">${service.basePrice}</span>
                    </div>
                    <Link
                      href={`/services/${service._id}`}
                      className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-slate-500">Loading services...</div>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}