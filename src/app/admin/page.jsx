"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  ShieldAlert,
  Users,
  Layers,
  Database,
  Trash2,
  Loader2,
  AlertTriangle,
  RefreshCw,
  CheckCircle,
  FileText
} from 'lucide-react';
export default function AdminPage() {
  const { user, token, loading: authLoading, isAdmin } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cleaningUp, setCleaningUp] = useState(false);

  const fetchStats = () => {
    try {
      const history = JSON.parse(localStorage.getItem('pdf_job_history') || '[]');
      const completed = history.filter((j) => j.status === 'completed').length;
      const failed = history.filter((j) => j.status === 'failed').length;
      const totalDiskUsage = history.reduce((sum, j) => sum + (j.outputFile?.size || 0), 0);

      setStats({
        totalJobs: history.length,
        completedJobs: completed,
        failedJobs: failed,
        activeJobs: 0,
        totalUsers: 1,
        totalDiskUsage,
        storageQuota: 10 * 1024 * 1024 * 1024,
        storageUsagePercent: 0.1,
        diskAlertTriggered: false
      });
    } catch (err) {
      console.error(err);
      toast.error('Error loading admin stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth?mode=login');
      } else if (!isAdmin()) {
        toast.error('Access denied: Admin role required');
        router.push('/');
      } else {
        fetchStats();
      }
    }
  }, [user, authLoading]);

  const handleCleanup = () => {
    if (!confirm('Are you sure you want to clear local processing history?')) {
      return;
    }

    setCleaningUp(true);
    try {
      localStorage.removeItem('pdf_job_history');
      toast.success('Local processing history cleared.');
      fetchStats();
    } catch (err) {
      toast.error('Failed to clear history');
    } finally {
      setCleaningUp(false);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto min-h-[calc(100vh-10rem)] flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground">Loading admin metrics...</p>
      </div>
    );
  }

  if (!user || !isAdmin()) {
    return null; // Handled by useEffect redirect
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Admin header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <ShieldAlert className="h-8 w-8 text-accent" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Monitor job status, queues, users, and server storage capacity.</p>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={fetchStats}
            className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
          >
            Refresh Dashboard
          </button>
          
          <button
            disabled={cleaningUp}
            onClick={handleCleanup}
            className="flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-rose-900 text-xs font-bold text-white px-4 py-2.5 transition-colors shadow-lg shadow-rose-950/20"
          >
            {cleaningUp ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Purging Storage...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                <span>Run Storage Purge</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid values */}
      {stats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Metric 1 */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 glass">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Registered Users</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-black text-white">{stats.totalUsers}</p>
            </div>

            {/* Metric 2 */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 glass">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Staged Jobs</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-primary">
                  <Layers className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-black text-white">{stats.totalJobs}</p>
            </div>

            {/* Metric 3 */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 glass">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Completed Jobs</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <CheckCircle className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-black text-white">
                {stats.completedJobs}
                <span className="text-xs font-bold text-muted-foreground ml-2">
                  ({stats.totalJobs ? Math.round((stats.completedJobs / stats.totalJobs) * 100) : 0}%)
                </span>
              </p>
            </div>

            {/* Metric 4 */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 glass">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Storage Utilized</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                  <Database className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-black text-white">{formatBytes(stats.storageUsedBytes)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Jobs list (col-span-2) */}
            <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.01] p-6 glass space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <span>Recent System Activity</span>
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-xs text-muted-foreground font-bold uppercase bg-black/10">
                      <th className="py-3 px-4">Job ID</th>
                      <th className="py-3 px-4">Tool</th>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {stats.recentJobs.map((job) => (
                      <tr
                        key={job._id}
                        className="hover:bg-white/[0.005] cursor-pointer transition-colors text-zinc-300"
                        onClick={() => router.push(`/jobs/${job._id}`)}
                      >
                        <td className="py-3.5 px-4 font-mono text-xs text-zinc-400">
                          {job._id.substring(12)}...
                        </td>
                        <td className="py-3.5 px-4 font-semibold capitalize">
                          {job.type}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-zinc-500">
                          {job.userId ? job.userId.email : 'Anonymous'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                            job.status === 'completed'
                              ? 'bg-emerald-950/60 text-emerald-300'
                              : job.status === 'failed'
                              ? 'bg-rose-950/60 text-rose-300'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}>
                            {job.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Distribution metrics */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 glass space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-accent" />
                <span>Tools Usage</span>
              </h3>
              
              <div className="space-y-3.5">
                {stats.jobsByType.map((item) => (
                  <div key={item._id} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="capitalize text-white/95">{item._id}</span>
                      <span className="text-muted-foreground">{item.count} jobs</span>
                    </div>
                    {/* Bar visualization */}
                    <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full"
                        style={{
                          width: `${stats.totalJobs ? (item.count / stats.totalJobs) * 100 : 0}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
                {stats.jobsByType.length === 0 && (
                  <div className="text-center py-10 text-xs text-muted-foreground">
                    No active statistics yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
