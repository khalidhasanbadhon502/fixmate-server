import React from "react";
import Link from "next/link";
import { Wrench, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-xl">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </span>
            <span>
              Fix<span className="text-indigo-400">Mate</span>
            </span>
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed">
            Transparent, trackable on-demand repair platform for smart devices and home appliances.
          </p>
          <div className="pt-1 flex items-center gap-3">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixMate on X"
              className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500 flex items-center justify-center text-white transition"
            >
              {/* X Logo */}
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
            Categories
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link href="/services?category=Smartphones+%26+Tablets" className="hover:text-indigo-300">
                Smartphones &amp; Tablets
              </Link>
            </li>
            <li>
              <Link href="/services?category=Laptops+%26+PCs" className="hover:text-indigo-300">
                Laptops &amp; PCs
              </Link>
            </li>
            <li>
              <Link href="/services?category=Home+Appliances" className="hover:text-indigo-300">
                Home Appliances
              </Link>
            </li>
            <li>
              <Link href="/services?category=AC+%26+Cooling" className="hover:text-indigo-300">
                AC &amp; Cooling
              </Link>
            </li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
            Platform
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link href="/" className="hover:text-indigo-300">
                Home
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-indigo-300">
                Browse Services
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className="hover:text-indigo-300">
                Join as Customer or Tech
              </Link>
            </li>
            <li>
              <Link href="/sign-in" className="hover:text-indigo-300">
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
            Contact Us
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>support@fixmate.app</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Service Hub, Rangpur &amp; Dhaka</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500">
        &copy; 2026 FixMate. All rights reserved.
      </div>
    </footer>
  );
}