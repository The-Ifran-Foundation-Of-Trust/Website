"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, CheckCircle, AlertCircle, BookOpen, Edit2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, StudentProfile } from "@/lib/api";
import { ChangePasswordPanel } from "@/components/dashboard/ChangePasswordPanel";

export default function LibraryProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getStudentInfo();
      setProfile(data);
      setFormData({
        name: data?.name || "",
        email: data?.email || "",
      });
    } catch {
      showToast("Failed to load library profile data", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateProfile({
        name: formData.name,
        email: formData.email,
      });

      setProfile((prev: any) => ({
        ...prev,
        name: formData.name,
        email: formData.email,
      }));

      setIsEditing(false);
      showToast("Profile updated successfully!", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6 w-full">
        <div className="flex items-center space-x-6 bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <Skeleton className="w-24 h-24 md:w-32 md:h-32 rounded-full flex-shrink-0" />
          <div className="space-y-4 flex-1">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 w-full relative">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-6 left-1/2 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-md ${
              toast.type === "success"
                ? "bg-green-50/90 border-green-200 text-green-700 dark:bg-green-900/80 dark:border-green-800 dark:text-green-300"
                : "bg-red-50/90 border-red-200 text-red-700 dark:bg-red-900/80 dark:border-red-800 dark:text-red-300"
            }`}
          >
            {toast.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center gap-6"
      >
        <div className="relative group flex-shrink-0">
          <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-md ring-4 ring-white dark:ring-[#0f172a]">
            {profile?.name?.charAt(0).toUpperCase() || profile?.username?.charAt(0).toUpperCase() || "L"}
          </div>
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
              {profile?.name || profile?.username}
            </h1>
            {profile?.rollNo && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300">
                {profile.rollNo}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 dark:text-slate-400 text-xs">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> {profile?.email || "No email"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-purple-500" /> Library Member
            </span>
          </div>
        </div>
      </motion.div>

      {/* Personal Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-purple-600" /> Account Details
          </h2>
          {!isEditing ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 text-xs"
            >
              <Edit2 className="w-3.5 h-3.5" /> Edit Profile
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    name: profile?.name || "",
                    email: profile?.email || "",
                  });
                }}
                disabled={saving}
                className="flex items-center gap-1 text-xs text-slate-600"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1 text-xs bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Full Name</span>
            {isEditing ? (
              <Input
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                className="mt-1"
                placeholder="Full Name"
              />
            ) : (
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {profile?.name || profile?.username}
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Username</span>
            <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white">
              @{profile?.username}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Email Address</span>
            {isEditing ? (
              <Input
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                className="mt-1"
                type="email"
                placeholder="Email Address"
              />
            ) : (
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {profile?.email || "Not provided"}
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Assigned Library ID</span>
            <p className="text-sm font-bold text-purple-600 dark:text-purple-400">
              {profile?.rollNo || "LIB-Member"}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Password Change Panel */}
      <ChangePasswordPanel />
    </div>
  );
}
