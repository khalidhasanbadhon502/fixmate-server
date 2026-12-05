"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { LayoutDashboard, UserCog, LogOut } from "lucide-react";

export default function DashboardLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/sign-in");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-64 bg-white border border-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const roleHome =
    user.role === "admin"
      ? "/dashboard/admin"
      : user.role === "technician"
      ? "/dashboard/technician"
      : "/dashboard/customer";

  const sidebarItems = [
    { label: "Dashboard Overview", href: roleHome, icon: LayoutDashboard },
    { label: "Update Profile", href: "/dashboard/profile", icon: UserCog },
  ];

  return (
    <div className="bg-slate-50 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-7">
          {/* Sidebar */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="px-3 py-2 border-b border-slate-100 mb-2">
                <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                <span className="inline-block mt-1 text-[11px] uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                  {user.role}
                </span>
              </div>

              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? "bg-indigo-600 text-white shadow-2xs"
                        : "text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}

              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main Content with Topbar */}
          <div className="flex-1 min-w-0 space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div>
                <p className="text-xs uppercase tracking-wider text-indigo-600 font-semibold">
                  FixMate Workspace
                </p>
                <h2 className="text-lg font-bold text-slate-900 capitalize">{user.role} Dashboard</h2>
              </div>
              <div className="text-xs text-slate-500 font-medium">{user.email}</div>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}