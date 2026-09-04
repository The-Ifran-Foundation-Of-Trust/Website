"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";

export function ChangePasswordPanel() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: ""
  });

  // Calculate strength based on length and characters
  const calculateStrength = (pass: string) => {
    let score = 0;
    if (!pass) return score;
    if (pass.length > 8) score += 33;
    if (pass.match(/[A-Z]/) && pass.match(/[0-9]/)) score += 33;
    if (pass.match(/[^A-Za-z0-9]/)) score += 34;
    return score;
  };

  const strength = calculateStrength(passwords.new);
  
  let strengthColor = "bg-slate-200 dark:bg-slate-700";
  let strengthLabel = "Weak";
  
  if (strength > 0) {
    if (strength < 50) {
      strengthColor = "bg-red-500";
      strengthLabel = "Weak";
    } else if (strength < 90) {
      strengthColor = "bg-amber-500";
      strengthLabel = "Good";
    } else {
      strengthColor = "bg-emerald-500";
      strengthLabel = "Strong";
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setError("New passwords do not match.");
      return;
    }
    if (strength < 50) {
      setError("Please choose a stronger password.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await api.changePassword(passwords.current, passwords.new);
      if (response && response.success === false) {
        throw new Error(response.message || "Failed to update password.");
      }
      
      setSuccess(true);
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (err: any) {
      setError(err.message || "Failed to update password. Please verify your current password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-[#0f172a] p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800"
    >
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
          <ShieldCheck className="w-5 h-5 text-indigo-500" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Security Settings</h2>
          <p className="text-sm text-slate-500">Update your password to keep your account secure.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
        <Input
          type="password"
          label="Current Password"
          placeholder="Enter current password"
          value={passwords.current}
          onChange={(e) => setPasswords({...passwords, current: e.target.value})}
          disabled={loading || success}
          required
        />

        <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Input
            type="password"
            label="New Password"
            placeholder="Create a strong password"
            value={passwords.new}
            onChange={(e) => setPasswords({...passwords, new: e.target.value})}
            disabled={loading || success}
            required
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 -mt-1 mb-1">
            Password must be at least 8 characters long
          </p>
          
          {passwords.new && (
            <div className="space-y-1.5 px-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-500 dark:text-slate-400">Password strength</span>
                <span className={`font-semibold ${
                  strength < 50 ? "text-red-500" : strength < 90 ? "text-amber-500" : "text-emerald-500"
                }`}>
                  {strengthLabel}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${strength}%` }}
                  className={`h-full ${strengthColor} transition-all duration-300`}
                />
              </div>
            </div>
          )}

          <Input
            type="password"
            label="Confirm New Password"
            placeholder="Repeat your new password"
            value={passwords.confirm}
            onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
            disabled={loading || success}
            required
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 p-3 rounded-xl border border-red-100 dark:border-red-900/50">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
            <CheckCircle className="w-4 h-4 flex-shrink-0" /> Password successfully updated!
          </div>
        )}

        <div className="pt-2">
          <Button type="submit" disabled={loading || success || !passwords.current || !passwords.new} className="w-full sm:w-auto px-8 rounded-xl shadow-sm">
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Updating...</>
            ) : (
              <><Lock className="w-4 h-4 mr-2" /> Update Password</>
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
