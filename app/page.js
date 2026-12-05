"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Wrench,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Smartphone,
  Laptop,
  Tv,
  Wind,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const HOW_IT_WORKS = [
  {
    step: "STEP 01",
    title: "Browse & Request",
    description:
      "Pick an approved repair service and submit your device issue, address, and preferred date.",
  },
  {
    step: "STEP 02",
    title: "Technician Accepts",
    description:
      "A verified technician reviews your request, confirms schedule availability, and starts the job.",
  },
  {
    step: "STEP 03",
    title: "Track & Complete",
    description:
      "Follow live job status from requested to in-progress and completed with transparent billing.",
  },
  {
    step: "STEP 04",
    title: "Pay After Service",
    description:
      "Review the final amount set upon completion and pay securely online via Stripe.",
  },
];

const CATEGORIES = [
  {
    name: "Smartphones & Tablets",
    description: "Screens, batteries, charging ports & diagnostics",
    icon: Smartphone,
    badgeClass: "bg-indigo-50 text-indigo-600",
  },
  {
    name: "Laptops & PCs",
    description: "OS setup, motherboard fix, thermal care & upgrades",
    icon: Laptop,
    badgeClass: "bg-sky-50 text-sky-600",
  },
  {
    name: "Home Appliances",
    description: "Refrigerators, washing machines, microwaves & TVs",
    icon: Tv,
    badgeClass: "bg-emerald-50 text-emerald-600",
  },
  {
    name: "AC & Cooling",
    description: "Gas refill, deep servicing, PCB repair & installation",
    icon: Wind,
    badgeClass: "bg-amber-50 text-amber-600",
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Transparent Job Pipeline",
    description:
      "Every stage is tracked clearly from request to completion—no guesswork or hidden steps.",
    icon: Clock,
  },
  {
    title: "Pay Only After Completion",
    description:
      "Pay online only after your repair job is completed and your final amount is set.",
    icon: CheckCircle2,
  },
  {
    title: "Admin-Vetted Services",
    description:
      "All repair listings are reviewed before going live so you book with confidence.",
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredServices, setFeaturedServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/services?sort=latest`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setFeaturedServices(Array.isArray(data) ? data.slice(0, 6) : []);
        } else {
          setFeaturedServices([]);
        }
      } catch {
        setFeaturedServices([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/services?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/services");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-medium">
            <Wrench className="w-3.5 h-3.5 text-indigo-400" />
            Trusted Smart Device &amp; Home Appliance Repair
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Reliable Repairs From Request to{" "}
            <span className="text-indigo-400">Final Payment</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Connect with skilled technicians, track every repair step transparently, and pay
            securely via Stripe after job completion.
          </p>

          <form
            onSubmit={handleHeroSearch}
            className="max-w-xl mx-auto mt-6 flex flex-col sm:flex-row gap-2.5 bg-white p-2 rounded-2xl shadow-lg"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AC servicing, laptop screen, fridge repair..."
                className="w-full pl-10 pr-3 py-2.5 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer"
            >
              Find Services
            </button>
          </form>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Pay After Completion
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-400" /> Live Status Tracking
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-400" /> Verified Technicians
            </span>
          </div>
        </div>
      </section>

      {/* Featured Repair Services */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <Sparkles className="w-3.5 h-3.5" /> Ready to Book
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Featured Repair Services
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Latest approved and available services ready to book.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Browse all services <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 animate-pulse"
              >
                <div className="h-44 bg-slate-200 rounded-xl" />
                <div className="h-5 bg-slate-200 rounded w-2/3" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : featuredServices.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-2xs">
            <p className="text-slate-900 font-semibold text-base">
              No approved &amp; available services yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Technicians can add services and admins can approve them from the dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((service) => (
              <div
                key={service._id}
                className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md hover:border-indigo-200 transition flex flex-col"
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
                    <h3 className="text-lg font-bold text-slate-900">{service.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-2 mt-1">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block">Base Price</span>
                      <span className="text-base font-bold text-slate-900">
                        ${service.basePrice}
                      </span>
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
      </section>

      {/* How FixMate Works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Simple Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              How FixMate Works
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              A clear 4-step workflow built for accountability and peace of mind.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3"
              >
                <span className="inline-block px-2.5 py-1 rounded-md bg-indigo-600 text-white text-xs font-bold tracking-wide">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Popular Categories</h2>
          <p className="text-sm text-slate-600 mt-1">
            Explore repair services by device or home appliance category.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <Link
                key={cat.name}
                href={`/services?category=${encodeURIComponent(cat.name)}`}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 hover:border-indigo-300 hover:shadow-sm transition group"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${cat.badgeClass}`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why Choose FixMate */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold mb-8">Why Choose FixMate</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}