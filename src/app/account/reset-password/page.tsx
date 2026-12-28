import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ResetPasswordClient } from "@/components/ResetPasswordClient";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your Achu & Sons Computer Complex account.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-12 text-center text-slate-600">
          Loading password reset form...
        </div>
      }
    >
      <ResetPasswordClient />
    </Suspense>
  );
}