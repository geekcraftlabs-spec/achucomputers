/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("Product Stock / Quote");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const whatsappDirect = `https://wa.me/27810519223?text=${encodeURIComponent(
    `Hi Achu & Sons (${topic}), my name is ${name || "a customer"}. ${message}`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <nav className="text-xs text-slate-400 flex items-center gap-2">
            <Link href="/" className="hover:text-amber-400">
              Home
            </Link>
            <span>/</span>
            <span className="text-amber-400 font-semibold">Contact</span>
          </nav>
          <h1 className="text-3xl font-extrabold">
            Contact Achu &amp; Sons Computer Complex
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Need a bulk office quote, RAM/SSD compatibility check, or store directions?
            Reach our Marshalltown or Panorama team directly.
          </p>
        </div>

        <div className="bg-white rounded-xl p-3 self-start md:self-auto">
          <img
            src="/logo.png"
            alt="Achu & Sons Computer Complex"
            className="h-16 w-16 object-contain"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Contact Info + Branches */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900">
              Direct Channels
            </h2>

            <a
              href="tel:+27109805194"
              className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-amber-400 transition-colors"
            >
              <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">Store Landline</div>
                <div className="font-bold text-slate-900">(+27) 010 980 5194</div>
              </div>
            </a>

            <a
              href="https://wa.me/27810519223"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 transition-colors"
            >
              <div className="p-2.5 rounded-lg bg-emerald-600 text-white">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-emerald-800 font-medium">
                  WhatsApp Sales &amp; Support
                </div>
                <div className="font-bold text-slate-900">081 051 9223</div>
              </div>
            </a>

            <a
              href="mailto:info@achucomputer.co.za"
              className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-amber-400 transition-colors"
            >
              <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">Email</div>
                <div className="font-bold text-slate-900">
                  info@achucomputer.co.za
                </div>
              </div>
            </a>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900">
              Johannesburg Branches
            </h2>

            <div className="space-y-1.5 pb-4 border-b border-slate-100">
              <div className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>Marshalltown CBD (Main Store)</span>
              </div>
              <p className="text-sm text-slate-600">
                Swart Building, 26 Von Brandis St, Marshalltown, Johannesburg, 2001
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Mon–Fri: 08:30–17:00 · Sat: 08:30–14:00</span>
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>Panorama Flea Market</span>
              </div>
              <p className="text-sm text-slate-600">
                Mulbarton / Klipriver Dr, Johannesburg South
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Sat, Sun &amp; Public Holidays: 09:00–16:00</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-2xl font-extrabold text-slate-900">
                Inquiry Received, {name}!
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Thank you for contacting Achu &amp; Sons Computer Complex regarding{" "}
                <strong>{topic}</strong>. Need an immediate response? Send your exact
                message directly to our sales desk on WhatsApp:
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open in WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage("");
                  }}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Send Us a Message
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Ask about stock availability, bulk pricing, or laptop repairs.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+27 82 000 0000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Inquiry Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="Product Stock / Quote">Product Stock / Quote</option>
                    <option value="Bulk / School / Office Order">Bulk / School / Office Order</option>
                    <option value="Courier Guy Delivery">Courier Guy Delivery</option>
                    <option value="Warranty / Support">Warranty / Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which laptop, desktop, or part you are looking for..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Inquiry</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}