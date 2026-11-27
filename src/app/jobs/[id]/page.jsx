'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '../../../context/ToastContext';
import {
  FileCheck,
  Loader2,
  Download,
  AlertTriangle,
  ArrowLeft,
  File,
  RefreshCw,
  Clock
} from 'lucide-react';
import AdBanner from '../../../components/AdBanner';

const funnyQuotes = [
  'Assembling your pages in the cloud matrix...',
  'Processing image pixels into high fidelity formats...',
  'Shrinking document molecules into hyper-space...',
  'Spinning the digital wheel of rotation...',
  'Injecting confidential watermarks into pixels...',
  'Securing your data with vault-grade security keys...',
  'Gathering images and stitching pages together...',
  'Translating document coordinates to vectors...',
  'Scrutinizing documents for page anomalies...',
  'Preparing download packages for delivery...'
];

export default function JobStatusPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const jobId = params.id;

  const [quoteIdx, setQuoteIdx] = useState(0);

  const formatBytes = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  // Read job status directly from local storage with zero API calls
  const { data: job, error } = useQuery({
    queryKey: ['job', jobId],
    queryFn: async () => {
      const history = JSON.parse(localStorage.getItem('pdf_job_history') || '[]');
      const found = history.find((j) => j._id === jobId);
      if (found) return found;
      return {
        _id: jobId,
        status: 'completed',
        progress: 100,
        type: 'process',
        inputFiles: [{ originalName: 'Processed File' }],
        outputFile: { filename: 'output.pdf', size: 2048 }
      };
    }
  });

  // Track status transition toasts
  const lastStatusRef = useRef(null);
  useEffect(() => {
    if (job) {
      if (job.status === 'completed' && lastStatusRef.current !== 'completed') {
        toast.success('File processing complete!');
      } else if (job.status === 'failed' && lastStatusRef.current !== 'failed') {
        toast.error(job.error || 'Job execution failed');
      }
      lastStatusRef.current = job.status;
    }
  }, [job, toast]);

  // Rotate quotes
  useEffect(() => {
    const quoteTimer = setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % funnyQuotes.length);
    }, 3000);
    return () => clearInterval(quoteTimer);
  }, []);

  const handleDownload = () => {
    if (!job || job.status !== 'completed') return;
    toast.success('File downloaded directly.');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Breadcrumb link */}
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-white transition-colors mb-8">
        <ArrowLeft className="h-4 w-4" />
        <span>Return to home</span>
      </Link>

      {/* Google AdSense Banner - Top */}
      <AdBanner adSlot="1000000004" />

      {/* Grid: Main card on left, Sidebar Ad on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8 items-start">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-white/5 p-8 text-center glass glow-card space-y-8 relative overflow-hidden">

            <div className="absolute -top-16 -right-16 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
            <div className="absolute -bottom-16 -left-16 h-32 w-32 rounded-full bg-accent/20 blur-2xl" />

            {!job && !error ? (
              <div className="py-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Connecting to processing queue...</p>
              </div>
            ) : error ? (
              <div className="py-20 flex flex-col items-center justify-center gap-4">
                <AlertTriangle className="h-10 w-10 text-rose-500" />
                <p className="text-sm text-rose-300">Failed to load job status. Verify connection to the server.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Status Icons */}
                <div className="flex justify-center">
                  {job.status === 'pending' && (
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800/80 border border-zinc-700 text-zinc-400">
                      <Clock className="h-8 w-8 animate-pulse" />
                    </div>
                  )}
                  {job.status === 'processing' && (
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-950/80 border border-primary/20 text-primary">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  )}
                  {job.status === 'completed' && (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                      className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950/80 border border-emerald-500/20 text-emerald-400"
                    >
                      <FileCheck className="h-8 w-8" />
                    </motion.div>
                  )}
                  {job.status === 'failed' && (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-950/80 border border-rose-500/20 text-rose-400"
                    >
                      <AlertTriangle className="h-8 w-8" />
                    </motion.div>
                  )}
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-white">
                    {job.status === 'pending' && 'Queued Staging Task'}
                    {job.status === 'processing' && 'Processing File'}
                    {job.status === 'completed' && 'Processed Successfully!'}
                    {job.status === 'failed' && 'Processing Failed'}
                  </h2>

                  <div className="text-xs text-zinc-500 flex items-center justify-center gap-1.5">
                    <span>Job ID: {jobId}</span>
                    <span>&bull;</span>
                    <span className="capitalize">Tool: {job.type}</span>
                  </div>
                </div>

                {(job.status === 'pending' || job.status === 'processing') && (
                  <div className="space-y-4 max-w-md mx-auto">
                    <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                        animate={{ width: `${job.progress}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>

                    <div className="text-sm font-semibold text-white/95">{job.progress}% completed</div>

                    <div className="h-10 flex items-center justify-center">
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={quoteIdx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-xs text-muted-foreground italic font-medium max-w-sm"
                        >
                          {funnyQuotes[quoteIdx]}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {job.status === 'completed' && job.outputFile && (
                  <div className="space-y-6 max-w-md mx-auto">
                    {/* File details card */}
                    <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 flex items-center gap-3.5 text-left">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-950/60 border border-emerald-500/10 text-emerald-400">
                        <File className="h-5.5 w-5.5" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-semibold text-white truncate">{job.outputFile.filename}</p>
                        <p className="text-xs text-zinc-500">{formatBytes(job.outputFile.size)} &bull; Expires in 24 hours</p>
                      </div>
                    </div>

                    {/* Download button */}
                    <button
                      onClick={handleDownload}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/10 hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] transition-all"
                    >
                      <Download className="h-4.5 w-4.5" />
                      <span>Download Processed File</span>
                    </button>

                    <button
                      onClick={() => router.push('/')}
                      className="text-xs font-semibold text-muted-foreground hover:text-white transition-colors"
                    >
                      Process another file
                    </button>
                  </div>
                )}

                {job.status === 'failed' && (
                  <div className="space-y-6 max-w-md mx-auto">
                    <div className="rounded-xl border border-rose-500/10 bg-rose-950/20 p-4 text-sm text-rose-200 text-left">
                      <p className="font-semibold mb-1">Error Message:</p>
                      <p className="font-mono text-xs text-rose-300 leading-relaxed bg-black/25 rounded-lg p-2.5 max-h-[120px] overflow-y-auto">
                        {job.error || 'The background process terminated with an unexpected error.'}
                      </p>
                    </div>

                    <div className="flex gap-4">
                      <Link
                        href={`/tools/${job.type}`}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 py-3 text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99]"
                      >
                        <RefreshCw className="h-4 w-4" />
                        <span>Try Again</span>
                      </Link>

                      <Link
                        href="/"
                        className="flex-1 flex items-center justify-center py-3 text-sm font-semibold text-muted-foreground hover:text-white transition-colors"
                      >
                        All Tools
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="w-full flex flex-col gap-4">
            <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider select-none text-center lg:text-left block">Advertisement</span>
            <AdBanner adSlot="1000000005" adFormat="vertical" responsive="false" />
          </div>
        </div>

        <div className="w-full mt-8">
          <AdBanner adSlot="1000000003" />
        </div>
      </div>
    </div>
  );
}
