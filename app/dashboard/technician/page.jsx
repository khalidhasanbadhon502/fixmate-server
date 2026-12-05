"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

const CATEGORIES = [
  "Smartphones & Tablets",
  "Laptops & PCs",
  "Home Appliances",
  "AC & Cooling",
];

const SERVICE_MODES = ["Home Visit", "Workshop"];

const processAndCompressImage = (file, maxDimension = 1600, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;

        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context not available"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to process image"));
              return;
            }
            const cleanName =
              (file.name || "service-image").replace(/\.[^/.]+$/, "") + ".jpg";
            resolve(new File([blob], cleanName, { type: "image/jpeg" }));
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () =>
        reject(
          new Error("Unsupported image format in browser. Try JPG, PNG, or WEBP.")
        );
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
};

export default function TechnicianDashboardPage() {
  const { user, token, apiUrl } = useAuth();

  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Service form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Smartphones & Tablets");
  const [basePrice, setBasePrice] = useState("");
  const [serviceMode, setServiceMode] = useState("Home Visit");
  const [serviceArea, setServiceArea] = useState("");
  const [estimatedDuration, setEstimatedDuration] = useState("1-2 hours");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Edit Service modal state
  const [editingService, setEditingService] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  // Complete Booking modal state (for finalAmount)
  const [completingBooking, setCompletingBooking] = useState(null);
  const [finalAmount, setFinalAmount] = useState("");
  const [updatingStatusId, setUpdatingStatusId] = useState("");

  const loadTechnicianData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [srvRes, bkRes] = await Promise.all([
        fetch(`${apiUrl}/api/technician/services`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${apiUrl}/api/bookings/technician`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
      ]);

      if (srvRes.ok) {
        const srvData = await srvRes.json();
        setServices(Array.isArray(srvData) ? srvData : []);
      }
      if (bkRes.ok) {
        const bkData = await bkRes.json();
        setBookings(Array.isArray(bkData) ? bkData : []);
      }
    } catch {
      toast.error("Failed to load technician dashboard data");
    } finally {
      setLoading(false);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    if (user?.area && !serviceArea) {
      setServiceArea(user.area);
    }
  }, [user, serviceArea]);

  useEffect(() => {
    loadTechnicianData();
  }, [loadTechnicianData]);

  const uploadToImgBB = async (file) => {
    if (!file) return null;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return null;
    }

    if (!IMGBB_KEY || IMGBB_KEY === "your_imgbb_api_key_here") {
      toast.error(
        "Valid NEXT_PUBLIC_IMGBB_API_KEY missing in .env.local (restart dev server after edit)"
      );
      return null;
    }

    setUploadingImg(true);
    try {
      let fileToUpload = file;

      if (
        file.size > 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        fileToUpload = await processAndCompressImage(file);
      }

      const formData = new FormData();
      formData.append("image", fileToUpload);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data?.error?.message || "ImgBB upload failed");
      }

      toast.success("Image uploaded to ImgBB!");
      return data.data.display_url;
    } catch (err) {
      toast.error(err.message || "Image upload failed");
      return null;
    } finally {
      setUploadingImg(false);
    }
  };

  const handleCreateImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadToImgBB(file);
    if (url) setImage(url);
  };

  const handleEditImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editingService) return;
    const url = await uploadToImgBB(file);
    if (url) {
      setEditingService((prev) => ({ ...prev, image: url }));
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!image) {
      toast.error("Please upload a service image via ImgBB first.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/api/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          category,
          description,
          image,
          basePrice: Number(basePrice),
          estimatedDuration,
          serviceMode,
          serviceArea,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create service");

      toast.success(
        "Service published with status: pending (awaiting admin approval)"
      );
      setTitle("");
      setBasePrice("");
      setEstimatedDuration("1-2 hours");
      setImage("");
      setDescription("");
      await loadTechnicianData();
    } catch (err) {
      toast.error(err.message || "Failed to publish service");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingService?._id) return;

    setEditSaving(true);
    try {
      const res = await fetch(`${apiUrl}/api/services/${editingService._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editingService.title,
          category: editingService.category,
          description: editingService.description,
          image: editingService.image,
          basePrice: Number(editingService.basePrice),
          estimatedDuration: editingService.estimatedDuration,
          serviceMode: editingService.serviceMode,
          serviceArea: editingService.serviceArea,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update service");

      toast.success(
        "Service updated! Status reset to pending for admin re-approval."
      );
      setEditingService(null);
      await loadTechnicianData();
    } catch (err) {
      toast.error(err.message || "Failed to update service");
    } finally {
      setEditSaving(false);
    }
  };

  const handleToggleAvailability = async (serviceId) => {
    try {
      const res = await fetch(`${apiUrl}/api/services/${serviceId}/availability`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to toggle availability");

      toast.success(
        `Service marked as ${data.isAvailable ? "Available" : "Unavailable"}`
      );
      await loadTechnicianData();
    } catch (err) {
      toast.error(err.message || "Failed to toggle availability");
    }
  };

  const handleDeleteService = async (serviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${apiUrl}/api/services/${serviceId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete service");

      toast.success("Service deleted successfully");
      await loadTechnicianData();
    } catch (err) {
      toast.error(err.message || "Failed to delete service");
    }
  };

  const updateBookingStatus = async (bookingId, nextStatus, amountValue = null) => {
    setUpdatingStatusId(bookingId);
    try {
      const payload = { nextStatus };
      if (nextStatus === "completed") {
        payload.finalAmount = Number(amountValue);
      }

      const res = await fetch(`${apiUrl}/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status");

      toast.success(`Job status updated to ${nextStatus}`);
      setCompletingBooking(null);
      setFinalAmount("");
      await loadTechnicianData();
    } catch (err) {
      toast.error(err.message || "Failed to update status");
    } finally {
      setUpdatingStatusId("");
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(finalAmount);
    if (!numeric || numeric <= 0) {
      toast.error("Please enter a valid final amount greater than 0.");
      return;
    }
    await updateBookingStatus(completingBooking._id, "completed", numeric);
  };

  const approvedCount = services.filter(
    (s) => s.approvalStatus === "approved"
  ).length;
  const pendingRequestsCount = bookings.filter(
    (b) => b.status === "requested"
  ).length;

  return (
    <div className="space-y-8 text-slate-900">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Total Services
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {services.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Approved Services
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            {approvedCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Pending Requests
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {pendingRequestsCount}
          </p>
        </div>
      </div>

      {/* Add New Repair Service */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
        <h2 className="text-xl font-bold text-slate-900 mb-4">
          Add New Repair Service
        </h2>

        <form onSubmit={handleAddService} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Service Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Split AC Deep Servicing"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Base Price ($)
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="e.g. 45"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Service Mode
              </label>
              <select
                value={serviceMode}
                onChange={(e) => setServiceMode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {SERVICE_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Service Area
              </label>
              <input
                type="text"
                required
                value={serviceArea}
                onChange={(e) => setServiceArea(e.target.value)}
                placeholder="e.g. Rangpur / Dhaka"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Estimated Duration
              </label>
              <input
                type="text"
                required
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                placeholder="1-2 hours"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Upload Service Image (ImgBB — Auto Compressed)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleCreateImageChange}
              className="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {uploadingImg && (
              <p className="text-xs text-indigo-600 mt-1">
                Processing &amp; uploading image to ImgBB...
              </p>
            )}
            {image && (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={image}
                  alt="Service Preview"
                  className="w-20 h-14 rounded-lg object-cover border border-slate-200"
                />
                <span className="text-xs text-emerald-700 font-medium">
                  Image ready
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is included in this repair service?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || uploadingImg}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
          >
            {submitting
              ? "Publishing..."
              : "Publish Service (Pending Approval)"}
          </button>
        </form>
      </section>

      {/* My Services */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
        <h2 className="text-xl font-bold text-slate-900 mb-4">My Services</h2>

        {loading ? (
          <p className="text-sm text-slate-500">Loading your services...</p>
        ) : services.length === 0 ? (
          <p className="text-sm text-slate-500">
            You have not created any services yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Base Price</th>
                  <th className="py-3 px-4">Approval</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((srv) => (
                  <tr key={srv._id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">
                      {srv.title}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{srv.category}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      ${srv.basePrice}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          srv.approvalStatus === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : srv.approvalStatus === "rejected"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {srv.approvalStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(srv._id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          srv.isAvailable
                            ? "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {srv.isAvailable ? "Available" : "Unavailable"}
                      </button>
                    </td>
                    <td className="py-3.5 pl-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditingService({ ...srv })}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv._id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Manage Requests (Job Pipeline) */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
        <h2 className="text-xl font-bold text-slate-900 mb-4">
          Manage Repair Requests
        </h2>

        {loading ? (
          <p className="text-sm text-slate-500">Loading repair requests...</p>
        ) : bookings.length === 0 ? (
          <p className="text-sm text-slate-500">
            No repair requests received yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Schedule &amp; Area</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Final Bill</th>
                  <th className="py-3 pl-4 text-right">Pipeline Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((bk) => (
                  <tr key={bk._id}>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-900">
                        {bk.serviceTitle}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {bk.problemDescription}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">
                        {bk.customerName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {bk.customerPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p>{bk.preferredDate}</p>
                      <p>{bk.address}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold capitalize">
                        {bk.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {bk.finalAmount ? `$${bk.finalAmount}` : "—"}
                    </td>
                    <td className="py-3.5 pl-4 text-right space-x-2 whitespace-nowrap">
                      {bk.status === "requested" && (
                        <>
                          <button
                            type="button"
                            disabled={updatingStatusId === bk._id}
                            onClick={() => updateBookingStatus(bk._id, "accepted")}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={updatingStatusId === bk._id}
                            onClick={() => updateBookingStatus(bk._id, "rejected")}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {bk.status === "accepted" && (
                        <button
                          type="button"
                          disabled={updatingStatusId === bk._id}
                          onClick={() => updateBookingStatus(bk._id, "in-progress")}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                        >
                          Start Job (In Progress)
                        </button>
                      )}

                      {bk.status === "in-progress" && (
                        <button
                          type="button"
                          disabled={updatingStatusId === bk._id}
                          onClick={() => {
                            setCompletingBooking(bk);
                            setFinalAmount(bk.basePrice || "");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}

                      {!["requested", "accepted", "in-progress"].includes(
                        bk.status
                      ) && <span className="text-xs text-slate-400">No action</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal: Set Final Amount on Completion */}
      {completingBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-lg">
            <h3 className="text-lg font-bold text-slate-900">
              Complete Repair &amp; Set Final Bill
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Service:{" "}
              <span className="font-semibold text-slate-700">
                {completingBooking.serviceTitle}
              </span>{" "}
              (Base: ${completingBooking.basePrice})
            </p>

            <form onSubmit={handleCompleteSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Final Amount ($)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={finalAmount}
                  onChange={(e) => setFinalAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompletingBooking(null);
                    setFinalAmount("");
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingStatusId === completingBooking._id}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  Confirm Completed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Service (Resets approvalStatus to pending) */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg w-full shadow-lg my-8">
            <h3 className="text-lg font-bold text-slate-900">Edit Service</h3>
            <p className="text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg mt-2">
              Editing a service resets its status to <strong>pending</strong>{" "}
              until admin re-approves.
            </p>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Service Title
                </label>
                <input
                  type="text"
                  required
                  value={editingService.title}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={editingService.category}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        category: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                    Base Price ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={editingService.basePrice}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        basePrice: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                    Service Mode
                  </label>
                  <select
                    value={editingService.serviceMode}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        serviceMode: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                  >
                    {SERVICE_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                    Service Area
                  </label>
                  <input
                    type="text"
                    required
                    value={editingService.serviceArea}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        serviceArea: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Estimated Duration
                </label>
                <input
                  type="text"
                  value={editingService.estimatedDuration || ""}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      estimatedDuration: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Replace Image (ImgBB)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEditImageChange}
                  className="block w-full text-xs text-slate-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving || uploadingImg}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                >
                  {editSaving ? "Saving..." : "Save & Resubmit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}