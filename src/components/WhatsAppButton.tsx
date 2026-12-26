"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  message?: string;
}

export function WhatsAppButton({
  message = "Hi Achu & Sons Computer Complex, I need assistance with a product on your website.",
}: WhatsAppButtonProps) {
  const url = `https://wa.me/27810519223?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Achu & Sons on WhatsApp"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-3.5 py-3 sm:px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg hover:shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline text-sm font-semibold">
        WhatsApp Sales
      </span>
    </a>
  );
}