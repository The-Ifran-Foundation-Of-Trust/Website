"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Phone, Calendar, Shield, Edit2, Save, X, CheckCircle, AlertCircle, Camera } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { ChangePasswordPanel } from "@/components/dashboard/ChangePasswordPanel";

export default function TeacherProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [profile, setProfile] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "+1 (555) 123-4567", // Mocked for now since backend doesn't support it yet
    joinedDate: "August 2023", // Mocked for now
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getTeacherProfile();
      setProfile(data);
      setFormData({
        name: data.name || "",
        email: data.email || "",
        phoneNumber: "+1 (555) 123-4567",
        joinedDate: "August 2023",
      });
    } catch (err) {
      showToast("Failed to load profile data", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    setSaving(true);
    // Simulate API call for saving (since PUT /teacher/profile doesn't exist yet)
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // Update local profile state to match the "saved" data
    setProfile((prev: any) => ({
      ...prev,
      name: formData.name,
      email: formData.email,
    }));

    setSaving(false);
    setIsEditing(false);
    showToast("Profile updated successfully!", "success");
  };

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6 w-full">
        <div className="flex items-center space-x-6 bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <Skeleton className="w-24 h-24 md:w-32 md:h-32 rounded-full flex-shrink-0" />
          <div className="space-y-4 flex-1">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-8">
          <Skeleton className="h-6 w-1/4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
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
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-md ring-4 ring-white dark:ring-[#0f172a]">
            {profile?.name?.charAt(0).toUpperCase() || "T"}
          </div>
          {isEditing && (
            <button className="absolute bottom-0 right-0 p-2.5 bg-white dark:bg-slate-800 rounded-full shadow-lg border border-slate-200 dark:border-slate-700 hover:scale-105 transition-transform text-slate-600 dark:text-slate-300 group-hover:bg-slate-50">
              <Camera className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex-1 text-center md:text-left space-y-2.5">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
            {profile?.name}
          </h1>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 dark:text-slate-400 text-sm">
            <span className="flex items-center gap-1.5">
              <Mail className="w-4 h-4" /> {profile?.email}
            </span>
            <span className="hidden md:inline">•</span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> ID: #{profile?.id}
            </span>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2">
            {profile?.assignedClasses?.map((cls: string) => (
              <span key={cls} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-semibold border border-indigo-100 dark:border-indigo-800/50">
                {cls}
              </span>
            ))}
            {(!profile?.assignedClasses || profile.assignedClasses.length === 0) && (
              <span className="text-sm text-slate-400 italic">No assigned classes</span>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 mt-4 md:mt-0">
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="gap-2 shadow-sm rounded-xl">
              <Edit2 className="w-4 h-4" /> Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-xl" onClick={() => { setIsEditing(false); setFormData({ ...formData, name: profile?.name, email: profile?.email }); }} disabled={saving}>
                <X className="w-4 h-4 mr-1.5" /> Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving} className="min-w-[140px] rounded-xl">
                {saving ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...
                  </div>
                ) : (
                  <><Save className="w-4 h-4 mr-2" /> Save Changes</>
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
          <User className="w-5 h-5 text-indigo-500" /> Personal Information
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
                {profile?.name}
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
                {profile?.email}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 flex justify-between">
              Phone Number
              {isEditing && <span className="text-xs text-indigo-500 font-normal opacity-80">Pending API</span>}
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
              Joined Date
            </label>
            <div className="flex h-12 w-full items-center gap-2 rounded-xl border border-transparent bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
              <Calendar className="w-4 h-4 opacity-50" />
              {formData.joinedDate}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Password Settings */}
      <ChangePasswordPanel />
    </div>
  );
}
