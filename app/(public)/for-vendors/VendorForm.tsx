"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api/client";
import { useAuth } from "@/app/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/ui-utils";

/* ================= CONSTANTS ================= */

const BUSINESS_TYPES = [
  "Clothing",
  "Footwear",
  "Accessories",
  "Beauty",
  "Jewelry",
];

/* ================= PAGE ================= */

export default function VendorForm() {
  const { user } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    businessName: "",
    email: "",
    phone: "",
    businessType: "",
    message: "",
  });

  /* ================= HANDLE ================= */

  const handleChange = (e: any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  /* ================= VALIDATION ================= */

  const validate = () => {
    if (!form.businessName.trim()) return "Business name required";

    if (!/^\S+@\S+\.\S+$/.test(form.email))
      return "Valid email required";

    if (!/^[6-9]\d{9}$/.test(form.phone))
      return "Valid phone required";

    if (!form.businessType)
      return "Select business category";

    return "";
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!user) {
      router.push("/login?redirect=/for-vendors");
      return;
    }

    if (user.sellerStatus === "approved") {
      router.push("/seller");
      return;
    }

    if (user.sellerStatus === "pending") {
      showToast("Already under review", "error");
      return;
    }

    const validation = validate();

    if (validation) {
      showToast(validation, "error");
      return;
    }

    try {
      setLoading(true);

      const slug = form.businessName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      await apiFetch("/marketplace/seller/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          storeName: form.businessName.trim(),
          slug,
          contactEmail: form.email.trim().toLowerCase(),
          contactPhone: form.phone.trim(),
          description: form.message.trim(),
        }),
      });

      showToast(
        "Application submitted successfully",
        "success"
      );

      router.push("/");

      setForm({
        businessName: "",
        email: "",
        phone: "",
        businessType: "",
        message: "",
      });

    } catch (err: any) {
      showToast(
        err.message || "Submission failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-8 rounded-2xl shadow-sm max-w-xl mx-auto transition-colors duration-300"
    >

      <h2 className="text-xl font-bold text-center text-black dark:text-white">
        Become a Seller
      </h2>

      <Input
        label="Business Name"
        name="businessName"
        value={form.businessName}
        onChange={handleChange}
      />

      <Input
        label="Email"
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
      />

      <Input
        label="Phone Number"
        name="phone"
        value={form.phone}
        onChange={handleChange}
      />

      <div>
        <label className="block mb-2 text-sm font-medium text-black dark:text-white">
          Business Category
        </label>

        <select
          required
          name="businessType"
          value={form.businessType}
          onChange={handleChange}
          className="w-full border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#F5A623] transition"
        >

          <option value="">Select category</option>

          {BUSINESS_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}

        </select>
      </div>

      <textarea
        name="message"
        placeholder="Tell us about your brand..."
        value={form.message}
        onChange={handleChange}
        className="w-full border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#F5A623] transition"
      />

      <button
        disabled={loading}
        className="w-full py-4 bg-black dark:bg-white text-white dark:text-black rounded-xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Application"}
      </button>

    </form>
  );
}

/* ================= INPUT ================= */

function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
}: any) {
  return (
    <div>

      <label className="block mb-2 text-sm font-medium text-black dark:text-white">
        {label}
      </label>

      <input
        required
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#F5A623] transition"
      />

    </div>
  );
}