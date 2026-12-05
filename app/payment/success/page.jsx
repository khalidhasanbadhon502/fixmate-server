"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { token, apiUrl } = useAuth();

  const [statusText, setStatusText] = useState("Verifying your Stripe payment...");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifySession = async () => {
      if (!sessionId || !token) return;
      try {
        const res = await fetch(`${apiUrl}/api/payments/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ sessionId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Verification failed");
        setVerified(true);
        setStatusText("Payment verified and recorded successfully!");
      } catch (err) {
        setStatusText(err.message || "Could not verify payment");
      }
    };
    verifySession();
  }, [sessionId, token, apiUrl]);

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-4">
        <CheckCircle2
          className={`w-14 h-14 mx-auto ${verified ? "text-emerald-600" : "text-slate-400"}`}
        />
        <h1 className="text-2xl font-bold text-slate-900">
          {verified ? "Payment Completed" : "Payment Status"}
        </h1>
        <p className="text-sm text-slate-600">{statusText}</p>
        <div className="pt-3">
          <Link
            href="/dashboard/customer"
            className="inline-block px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            Go to Customer Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="max-w-lg mx-auto px-4 py-20 text-center text-sm">Verifying...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}