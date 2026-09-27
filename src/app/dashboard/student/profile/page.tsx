"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Phone, Shield, Edit2, Save, X, CheckCircle, AlertCircle, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, StudentProfile } from "@/lib/api";
import { ChangePasswordPanel } from "@/components/dashboard/ChangePasswordPanel";

export default function StudentProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "", 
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
        phoneNumber: data?.phone || "+1 (555) 000-0000",
      });
    } catch {
      showToast("Failed to load profile data", "error");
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
      {/* Toast Notification */}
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
        className="bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center gap-6"
      >
        <div className="relative group flex-shrink-0">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-4xl font-bold shadow-md ring-4 ring-white dark:ring-[#0f172a]">
            {profile?.name?.charAt(0).toUpperCase() || profile?.username?.charAt(0).toUpperCase() || "S"}
          </div>
        </div>

        <div className="flex-1 text-center md:text-left space-y-2.5">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
            {profile?.name || profile?.username}
          </h1>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 dark:text-slate-400 text-sm">
            <span className="flex items-center gap-1.5">
              <Mail className="w-4 h-4" /> {profile?.email || "No email"}
            </span>
            <span className="hidden md:inline">•</span>
            <span className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" /> Class: {profile?.class || profile?.className || "Unassigned"}
            </span>
          </div>
        </div>

        <div className="flex-shrink-0 mt-4 md:mt-0">
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="gap-2 shadow-sm rounded-xl">
              <Edit2 className="w-4 h-4" /> Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-xl" onClick={() => { setIsEditing(false); setFormData({ ...formData, name: profile?.name || "", email: profile?.email || "" }); }} disabled={saving}>
                <X className="w-4 h-4 mr-1.5" /> Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving} className="min-w-[140px] rounded-xl">
                {saving ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...
                  </div>
                ) : (
                  <><Save className="w-4 h-4 mr-2" /> Save</>
                )}
              </Button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Information Form Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <User className="w-5 h-5 text-emerald-500" /> Personal Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1">Full Name</label>
            {isEditing ? (
              <Input 
                value={formData.name} 
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            ) : (
              <div className="flex h-12 w-full rounded-xl border border-transparent bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-900 dark:text-white">
                {profile?.name || profile?.username}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1">Email Address</label>
            {isEditing ? (
              <Input 
                type="email"
                value={formData.email} 
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            ) : (
              <div className="flex h-12 w-full rounded-xl border border-transparent bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-900 dark:text-white">
                {profile?.email || "Not provided"}
              </div>
            )}
          </div>
          
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 flex justify-between">
              Phone Number
              {isEditing && <span className="text-xs text-emerald-500 font-normal opacity-80">Pending API</span>}
            </label>
            {isEditing ? (
              <Input 
                value={formData.phoneNumber} 
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                disabled
                className="opacity-70 cursor-not-allowed"
              />
            ) : (
              <div className="flex h-12 w-full items-center gap-2 rounded-xl border border-transparent bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-900 dark:text-white">
                <Phone className="w-4 h-4 text-slate-400" />
                {formData.phoneNumber}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1">
              Roll Number
            </label>
            <div className="flex h-12 w-full items-center gap-2 rounded-xl border border-transparent bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
              <Shield className="w-4 h-4 opacity-50" />
              {profile?.rollNo || "Pending"}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Password Settings */}
      <ChangePasswordPanel />
    </div>
  );
}
