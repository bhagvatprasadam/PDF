"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  FileText,
  Download,
  AlertCircle,
  Clock,
  ArrowRight,
  Loader2,
  Calendar,
  Lock,
  ChevronRight
} from 'lucide-react';
export default function HistoryPage() {
  const { user, token, loading: authLoading } = useAuth();
  const toast = useToast();
  
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = () => {
    try {
      const data = JSON.parse(localStorage.getItem('pdf_job_history') || '[]');
      setJobs(data);
    } catch (err) {
      console.error(err);
      toast.error('Could not load processing history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (token) {
        fetchHistory();
      } else {
        setLoading(false);
      }
    }
  }, [token, authLoading]);

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isExpired = (expiresAtString) => {
    return new Date(expiresAtString) < new Date();
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto min-h-[calc(100vh-10rem)] flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground">Loading history records...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800 text-zinc-400 border border-zinc-700 mb-4">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Authentication Required</h2>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Sign in to your account to track your file conversions, manage outputs, and access history logs.
        </p>
        <Link
          href="/auth?mode=login"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.01]"
        >
          <span>Sign In</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">My Crafting History</h1>
          <p className="text-sm text-muted-foreground mt-1">Staged file links expire 24 hours after execution.</p>
        </div>
        <button
          onClick={fetchHistory}
          className="self-start rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
        >
          Refresh List
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
          <FileText className="h-10 w-10 text-zinc-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white">No history found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            You haven't run any PDF processing jobs yet. Go check out our tools!
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            <span>View all tools</span>
            <span>&rarr;</span>
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-white/[0.01] overflow-hidden glass">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-xs font-bold text-zinc-500 uppercase tracking-wider bg-black/10">
                  <th className="py-4 px-6">Tool type</th>
                  <th className="py-4 px-6">Source Files</th>
                  <th className="py-4 px-6">Created At</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {jobs.map((job) => {
                  const expired = isExpired(job.expiresAt);
                  return (
                    <tr key={job._id} className="hover:bg-white/[0.01] transition-colors text-sm text-zinc-300">
                      {/* Tool tag */}
                      <td className="py-4.5 px-6 font-semibold text-white">
                        <Link href={`/jobs/${job._id}`} className="hover:text-primary flex items-center gap-1.5">
                          <span className="capitalize">{job.type}</span>
                          <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                        </Link>
                      </td>
                      
                      {/* Source details */}
                      <td className="py-4.5 px-6 max-w-[200px] truncate">
                        {job.inputFiles.map(f => f.originalName).join(', ')}
                      </td>
                      
                      {/* Created date */}
                      <td className="py-4.5 px-6 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{formatDate(job.createdAt)}</span>
                        </span>
                      </td>
                      
                      {/* Status badge */}
                      <td className="py-4.5 px-6">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          job.status === 'completed'
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/10'
                            : job.status === 'failed'
                            ? 'bg-rose-950/60 text-rose-300 border-rose-500/10'
                            : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                        }`}>
                          {job.status === 'completed' && 'Completed'}
                          {job.status === 'failed' && 'Failed'}
                          {job.status === 'processing' && 'Processing'}
                          {job.status === 'pending' && 'Queued'}
                        </span>
                      </td>

                      {/* Download link trigger */}
                      <td className="py-4.5 px-6 text-right">
                        {job.status === 'completed' && job.outputFile ? (
                          expired ? (
                            <span className="text-xs text-zinc-600 italic">Expired</span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400">
                              <Download className="h-3.5 w-3.5" />
                              <span>{formatBytes(job.outputFile.size)}</span>
                            </span>
                          )
                        ) : job.status === 'failed' ? (
                          <span className="text-xs text-rose-400 flex items-center justify-end gap-1">
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>Error</span>
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-500 flex items-center justify-end gap-1">
                            <Clock className="h-3.5 w-3.5 animate-spin" />
                            <span>Running...</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
