"use client";

import React from "react";

export default function Error({ error, reset }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Something went wrong</h2>
        <p className="text-sm text-slate-600">{error?.message || "An unexpected error occurred."}</p>
        <button
          onClick={() => reset()}
          className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}