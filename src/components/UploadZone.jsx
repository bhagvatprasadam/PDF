"use client";

import React, { useRef, useState } from 'react';
import { UploadCloud, File, Trash2, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function UploadZone({
  files,
  setFiles,
  accept = '.pdf',
  maxFiles = 20,
  maxSizeMB = 50,
  label = 'PDF files'
}) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const validateFiles = (fileList) => {
    const validFiles = [];
    const errors = [];

    const allowedExtensions = accept.split(',').map(ext => ext.trim().toLowerCase());

    for (const file of fileList) {
      // 1. Size Check
      if (file.size > maxSizeMB * 1024 * 1024) {
        errors.push(`File "${file.name}" exceeds the ${maxSizeMB}MB upload limit.`);
        continue;
      }

      // 2. Extension Check
      const fileExt = '.' + file.name.split('.').pop().toLowerCase();
      const isAllowed = allowedExtensions.some((ext) => {
        if (ext === 'image/*') {
          return file.type.startsWith('image/');
        }
        return ext === fileExt;
      });

      if (!isAllowed) {
        errors.push(`File "${file.name}" is not supported. Only ${label} are allowed.`);
        continue;
      }

      validFiles.push(file);
    }

    if (errors.length > 0) {
      errors.forEach((err) => toast.error(err));
    }

    return validFiles;
  };

  const handleFilesLocally = async (fileList) => {
    if (files.length + fileList.length > maxFiles) {
      toast.error(`You can only upload up to ${maxFiles} files in total.`);
      return;
    }

    setUploading(true);
    setUploadProgress(50);

    try {
      const preparedFiles = fileList.map((file) => ({
        file,
        filename: file.name,
        originalName: file.name,
        size: file.size,
        mimetype: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png'),
        previewUrl: URL.createObjectURL(file)
      }));

      setUploadProgress(100);
      setFiles((prev) => [...prev, ...preparedFiles]);
      toast.success(`Loaded ${preparedFiles.length} file(s) for instant in-browser processing.`);
    } catch (err) {
      console.error(err);
      toast.error('Error loading file');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = Array.from(e.dataTransfer.files);
      const validated = validateFiles(dropped);
      if (validated.length > 0) {
        handleFilesLocally(validated);
      }
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = Array.from(e.target.files);
      const validated = validateFiles(selected);
      if (validated.length > 0) {
        handleFilesLocally(validated);
      }
    }
  };

  const removeFile = (indexToRemove) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="w-full">
      {/* Upload Box container */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed cursor-pointer text-center transition-all duration-300 ${isDragActive
            ? 'border-primary bg-primary/10 shadow-[0_0_20px_rgba(99,102,241,0.2)]'
            : 'border-white/10 hover:border-primary/50 hover:bg-white/[0.02] bg-white/[0.01]'
          }`}
        style={{ padding: '40px' }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={accept}
          onChange={handleChange}
          className="hidden"
          disabled={uploading}
        />

        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 border border-white/10 text-muted-foreground mb-4">
          <UploadCloud className="h-7 w-7 text-primary" />
        </div>

        <h3 className="text-lg font-bold text-white">Drag &amp; drop files here</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          or click to choose files from your computer
        </p>
        <p className="mt-3 text-xs text-zinc-500">
          Max {maxFiles} files, up to {maxSizeMB}MB each. Supported: {accept}
        </p>

        {uploading && (
          <div className="w-full max-w-xs mt-6">
            <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground mt-2 block">Uploading files...</span>
          </div>
        )}
      </div>

      {/* Uploaded files listing */}
      {files.length > 0 && (
        <div className="mt-8 space-y-3">
          <h4 className="text-sm font-bold text-muted-foreground flex items-center justify-between">
            <span>Staged Files ({files.length})</span>
            <button
              onClick={() => setFiles([])}
              className="text-xs hover:text-white transition-colors"
            >
              Clear All
            </button>
          </h4>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {files.map((file, idx) => (
              <div
                key={file.filename + idx}
                className="flex items-center justify-between rounded-xl bg-white/[0.02] border border-white/5 p-3 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 border border-white/5 text-muted-foreground">
                    <File className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div className="text-left overflow-hidden">
                    <p className="text-sm font-semibold text-white truncate max-w-[280px] sm:max-w-md">
                      {file.originalName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(file.size)}
                    </p>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(idx);
                  }}
                  className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
