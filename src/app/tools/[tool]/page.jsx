"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import UploadZone from '../../../components/UploadZone';
import ToolHeader from '../../../components/ToolHeader';
import AdBanner from '../../../components/AdBanner';
import {
  processImageDirectly,
  processPdfDirectly,
  convertImagesToPdfDirectly,
  downloadBlob
} from '../../../services/clientProcessor';
import {
  ArrowLeft,
  Settings,
  Sparkles,
  GitMerge,
  Scissors,
  Crop as CropIcon,
  RotateCw,
  ArrowUpDown,
  Trash2,
  FileDown,
  Type,
  Lock,
  FileImage,
  ImagePlus,
  Loader2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

const toolConfig = {
  merge: {
    title: 'Merge PDF',
    desc: 'Combine multiple PDF files into one clean document. You can stage files in any order.',
    icon: GitMerge,
    accept: '.pdf',
    label: 'PDF files',
    maxFiles: 20
  },
  split: {
    title: 'Split PDF',
    desc: 'Extract specific pages or page ranges from your PDF document.',
    icon: Scissors,
    accept: '.pdf',
    label: 'PDF file',
    maxFiles: 1
  },
  crop: {
    title: 'Crop PDF or Image',
    desc: 'Crop your PDF document boundaries or trim your images visually.',
    icon: CropIcon,
    accept: '.pdf,.png,.jpg,.jpeg,.webp,.gif',
    label: 'PDF or Image file',
    maxFiles: 1
  },
  rotate: {
    title: 'Rotate PDF or Image',
    desc: 'Rotate your PDF pages or rotate images by 90, 180, or 270 degrees.',
    icon: RotateCw,
    accept: '.pdf,.png,.jpg,.jpeg,.webp,.gif',
    label: 'PDF or Image files',
    maxFiles: 20
  },
  reorder: {
    title: 'Reorder Pages',
    desc: 'Rearrange the pages of your PDF. Specify a comma-separated list of zero-based indices.',
    icon: ArrowUpDown,
    accept: '.pdf',
    label: 'PDF file',
    maxFiles: 1
  },
  delete: {
    title: 'Delete Pages',
    desc: 'Delete pages from your PDF file. Specify a comma-separated list of zero-based indices.',
    icon: Trash2,
    accept: '.pdf',
    label: 'PDF file',
    maxFiles: 1
  },
  compress: {
    title: 'Compress PDF or Image',
    desc: 'Dramatically reduce file size for PDF documents or images by optimizing quality and dimensions.',
    icon: FileDown,
    accept: '.pdf,.png,.jpg,.jpeg,.webp,.gif',
    label: 'PDF or Image files',
    maxFiles: 20
  },
  watermark: {
    title: 'Watermark PDF or Image',
    desc: 'Add text-based watermark overlays with custom placement, opacity, and rotation to your documents or images.',
    icon: Type,
    accept: '.pdf,.png,.jpg,.jpeg,.webp,.gif',
    label: 'PDF or Image files',
    maxFiles: 20
  },
  protect: {
    title: 'Password Protect PDF',
    desc: 'Encrypt and secure your PDF with a password. Requires qpdf on the server.',
    icon: Lock,
    accept: '.pdf',
    label: 'PDF file',
    maxFiles: 1
  },
  pdf2img: {
    title: 'PDF to Image',
    desc: 'Convert PDF pages into PNG images. Multi-page PDFs will be zipped.',
    icon: FileImage,
    accept: '.pdf',
    label: 'PDF file',
    maxFiles: 1
  },
  img2pdf: {
    title: 'Image to PDF',
    desc: 'Compile PNG, JPEG, or WebP images into a single formatted PDF file.',
    icon: ImagePlus,
    accept: '.png,.jpg,.jpeg,.webp',
    label: 'Image files',
    maxFiles: 20
  },
  convert: {
    title: 'Convert File',
    desc: 'Convert PDF, DOCX, text, HTML, and images into other formats locally.',
    icon: RefreshCw,
    accept: '.pdf,.txt,.html,.png,.jpg,.jpeg,.webp,.docx,.epub,.odt,.xlsx,.pptx,.gif,.svg',
    label: 'Staged file (.pdf, .txt, .html, .docx, .png, .jpg, .jpeg, .webp, .epub, .odt, .xlsx, .pptx, .gif, .svg)',
    maxFiles: 1
  },
  resize: {
    title: 'Resize Image',
    desc: 'Resize your images by specifying exact width and height dimensions in pixels.',
    icon: RefreshCw,
    accept: '.png,.jpg,.jpeg,.webp,.gif',
    label: 'Image files',
    maxFiles: 20
  },
  flip: {
    title: 'Flip Image',
    desc: 'Mirror images horizontally, vertically, or in both directions.',
    icon: ArrowUpDown,
    accept: '.png,.jpg,.jpeg,.webp,.gif',
    label: 'Image files',
    maxFiles: 20
  }
};

function VisualCropper({ filename, previewUrl, onChange }) {
  const fileUrl = previewUrl || (filename?.startsWith('blob:') ? filename : '');

  const [xPercent, setXPercent] = useState(15);
  const [yPercent, setYPercent] = useState(15);
  const [widthPercent, setWidthPercent] = useState(70);
  const [heightPercent, setHeightPercent] = useState(70);

  const isImage = !filename.toLowerCase().endsWith('.pdf');

  const [pdfjsLoaded, setPdfjsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const dragStateRef = useRef(null);

  // Load PDF.js from CDN dynamically if it is a PDF
  useEffect(() => {
    if (isImage) {
      setLoading(false);
      return;
    }
    const scriptId = 'pdfjs-cdn-script';
    let script = document.getElementById(scriptId);

    const initPdfjs = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        setPdfjsLoaded(true);
      } else {
        setError('PDF engine failed to initialize.');
        setLoading(false);
      }
    };

    if (!window.pdfjsLib) {
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        script.onload = initPdfjs;
        script.onerror = () => {
          setError('Failed to load PDF preview engine.');
          setLoading(false);
        };
        document.head.appendChild(script);
      } else {
        script.addEventListener('load', initPdfjs);
      }
    } else {
      initPdfjs();
    }

    return () => {
      if (script) {
        script.removeEventListener('load', initPdfjs);
      }
    };
  }, [isImage]);

  // Render Page 1 of PDF
  useEffect(() => {
    if (isImage || !pdfjsLoaded) return;

    let isMounted = true;
    setLoading(true);
    setError('');

    const renderPdf = async () => {
      try {
        const loadingTask = window.pdfjsLib.getDocument(fileUrl);
        const pdf = await loadingTask.promise;

        if (!isMounted) return;

        const page = await pdf.getPage(1);

        if (!isMounted) return;

        // Render at fit scale
        const scale = 1.0;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };
        await page.render(renderContext).promise;

        if (isMounted) {
          setLoading(false);
        }
      } catch (err) {
        console.error('Error rendering PDF page preview:', err);
        if (isMounted) {
          setError('Failed to load PDF preview (Corrupted file or server CORS block).');
          setLoading(false);
        }
      }
    };

    renderPdf();

    return () => {
      isMounted = false;
    };
  }, [pdfjsLoaded, fileUrl, isImage]);

  // Notify parent of changes
  useEffect(() => {
    onChange({
      xPercent,
      yPercent,
      widthPercent,
      heightPercent
    });
  }, [xPercent, yPercent, widthPercent, heightPercent]);

  const handleMouseDown = (e, action, handle) => {
    e.preventDefault();
    e.stopPropagation();
    if (!containerRef.current || loading) return;

    const rect = containerRef.current.getBoundingClientRect();

    dragStateRef.current = {
      action,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: (xPercent / 100) * rect.width,
      startTop: (yPercent / 100) * rect.height,
      startWidth: (widthPercent / 100) * rect.width,
      startHeight: (heightPercent / 100) * rect.height,
      containerWidth: rect.width,
      containerHeight: rect.height
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!dragStateRef.current) return;
    const { action, handle, startX, startY, startLeft, startTop, startWidth, startHeight, containerWidth, containerHeight } = dragStateRef.current;

    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;

    let newLeft = startLeft;
    let newTop = startTop;
    let newWidth = startWidth;
    let newHeight = startHeight;

    if (action === 'drag') {
      newLeft = Math.max(0, Math.min(containerWidth - startWidth, startLeft + deltaX));
      newTop = Math.max(0, Math.min(containerHeight - startHeight, startTop + deltaY));
    } else if (action === 'resize') {
      if (handle === 'tl') {
        newLeft = Math.max(0, Math.min(startLeft + startWidth - 25, startLeft + deltaX));
        newWidth = startWidth + (startLeft - newLeft);
        newTop = Math.max(0, Math.min(startTop + startHeight - 25, startTop + deltaY));
        newHeight = startHeight + (startTop - newTop);
      } else if (handle === 'tr') {
        newWidth = Math.max(25, Math.min(containerWidth - startLeft, startWidth + deltaX));
        newTop = Math.max(0, Math.min(startTop + startHeight - 25, startTop + deltaY));
        newHeight = startHeight + (startTop - newTop);
      } else if (handle === 'bl') {
        newLeft = Math.max(0, Math.min(startLeft + startWidth - 25, startLeft + deltaX));
        newWidth = startWidth + (startLeft - newLeft);
        newHeight = Math.max(25, Math.min(containerHeight - startTop, startHeight + deltaY));
      } else if (handle === 'br') {
        newWidth = Math.max(25, Math.min(containerWidth - startLeft, startWidth + deltaX));
        newHeight = Math.max(25, Math.min(containerHeight - startTop, startHeight + deltaY));
      }
    }

    const nextLeft = (newLeft / containerWidth) * 100;
    const nextTop = (newTop / containerHeight) * 100;
    const nextWidth = (newWidth / containerWidth) * 100;
    const nextHeight = (newHeight / containerHeight) * 100;

    setXPercent(nextLeft);
    setYPercent(nextTop);


    
    setWidthPercent(nextWidth);
    setHeightPercent(nextHeight);
  };

  const handleMouseUp = () => {
    dragStateRef.current = null;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-white">Visual Crop Selection</h4>
        <span className="text-[10px] text-zinc-400">Drag box to move, corners to resize.</span>
      </div>

      <div
        ref={containerRef}
        className="relative select-none border border-white/10 rounded-xl overflow-hidden max-w-full mx-auto shadow-2xl bg-black/40 min-h-[300px] flex items-center justify-center"
        style={{ width: 'fit-content' }}
      >
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-950/80 z-20">
            <Loader2 className="h-6 w-6 text-primary animate-spin" />
            <span className="text-xs text-zinc-400">Loading Preview...</span>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-950/80 z-20 p-4">
            <AlertCircle className="h-6 w-6 text-rose-500" />
            <span className="text-xs text-rose-300 text-center">{error}</span>
          </div>
        )}

        {isImage ? (
          <img
            src={fileUrl}
            alt="Crop Preview"
            className="max-h-[500px] max-w-full w-auto block object-contain"
            onLoad={() => setLoading(false)}
            onError={() => {
              setError('Failed to load image preview');
              setLoading(false);
            }}
          />
        ) : (
          <canvas
            ref={canvasRef}
            className="max-h-[500px] max-w-full w-auto block object-contain"
          />
        )}

        {!loading && !error && (
          <>
            {/* Shading Overlays */}
            {/* Top */}
            <div
              className="absolute bg-black/50 top-0 left-0 right-0 pointer-events-none"
              style={{ height: `${yPercent}%` }}
            />
            {/* Bottom */}
            <div
              className="absolute bg-black/50 bottom-0 left-0 right-0 pointer-events-none"
              style={{ height: `${100 - (yPercent + heightPercent)}%` }}
            />
            {/* Left */}
            <div
              className="absolute bg-black/50 left-0 pointer-events-none"
              style={{
                top: `${yPercent}%`,
                height: `${heightPercent}%`,
                width: `${xPercent}%`
              }}
            />
            {/* Right */}
            <div
              className="absolute bg-black/50 right-0 pointer-events-none"
              style={{
                top: `${yPercent}%`,
                height: `${heightPercent}%`,
                width: `${100 - (xPercent + widthPercent)}%`
              }}
            />

            {/* Dynamic Selection Box */}
            <div
              onMouseDown={(e) => handleMouseDown(e, 'drag')}
              className="absolute border border-dashed border-primary shadow-[0_0_20px_rgba(99,102,241,0.2)] bg-primary/5 cursor-move"
              style={{
                left: `${xPercent}%`,
                top: `${yPercent}%`,
                width: `${widthPercent}%`,
                height: `${heightPercent}%`
              }}
            >
              {/* Handles */}
              <div
                onMouseDown={(e) => handleMouseDown(e, 'resize', 'tl')}
                className="absolute -top-1.5 -left-1.5 h-3.5 w-3.5 rounded-full bg-white border border-primary cursor-nwse-resize shadow-md"
              />
              <div
                onMouseDown={(e) => handleMouseDown(e, 'resize', 'tr')}
                className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-white border border-primary cursor-nesw-resize shadow-md"
              />
              <div
                onMouseDown={(e) => handleMouseDown(e, 'resize', 'bl')}
                className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 rounded-full bg-white border border-primary cursor-nesw-resize shadow-md"
              />
              <div
                onMouseDown={(e) => handleMouseDown(e, 'resize', 'br')}
                className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-white border border-primary cursor-nwse-resize shadow-md"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ToolPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token } = useAuth();
  const toast = useToast();

  const toolId = params.tool;
  const config = toolConfig[toolId];

  const fromParam = searchParams ? searchParams.get('from') : null;
  const toParam = searchParams ? searchParams.get('to') : null;

  const [allowedAccept, setAllowedAccept] = useState(config?.accept || '');
  const [allowedLabel, setAllowedLabel] = useState(config?.label || '');

  // Synchronize dynamic accepts when config or query params change
  useEffect(() => {
    if (toolId === 'convert' && fromParam) {
      const ext = `.${fromParam.toLowerCase()}`;
      setAllowedAccept(ext);
      setAllowedLabel(`${fromParam.toUpperCase()} file`);
    } else if (config) {
      setAllowedAccept(config.accept);
      setAllowedLabel(config.label);
    }
  }, [fromParam, toolId, config]);

  // Synchronize dynamic targetFormat when toParam is provided
  useEffect(() => {
    if (toolId === 'convert' && toParam) {
      setSettings(prev => ({
        ...prev,
        targetFormat: toParam.toLowerCase()
      }));
    }
  }, [toParam, toolId]);

  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [downloadResult, setDownloadResult] = useState(null);

  // Settings Form State
  const [settings, setSettings] = useState({
    pages: '1-2', // split
    x: 0, y: 0, width: 400, height: 600, // crop
    angle: 90, // rotate
    order: '2,0,1', // reorder
    pagesToRemove: '1', // delete
    text: 'CONFIDENTIAL', fontSize: 40, opacity: 0.3, rotation: -45, colorRed: 128, colorGreen: 128, colorBlue: 128, // watermark
    password: '', // protect
    targetFormat: '', // convert
    width: 800, height: 600, maintainAspectRatio: true, // resize
    direction: 'horizontal' // flip
  });


  // Dynamic targetFormat selection for convert tool when file is uploaded manually
  useEffect(() => {
    if (toolId === 'convert' && files.length > 0 && !toParam) {
      const file = files[0];
      const ext = '.' + file.originalName.split('.').pop().toLowerCase();
      const conversionMap = {
        '.pdf': 'txt',
        '.docx': 'pdf',
        '.txt': 'pdf',
        '.html': 'pdf',
        '.png': 'pdf',
        '.jpg': 'pdf',
        '.jpeg': 'pdf',
        '.webp': 'pdf',
        '.epub': 'pdf',
        '.odt': 'pdf',
        '.xlsx': 'pdf',
        '.pptx': 'pdf',
        '.gif': 'pdf',
        '.svg': 'pdf'
      };
      const defaultFormat = conversionMap[ext] || '';
      if (defaultFormat) {
        setSettings(prev => ({
          ...prev,
          targetFormat: defaultFormat
        }));
      }
    }
  }, [files, toolId, toParam]);

  const [validationError, setValidationError] = useState('');

  // Handle Input Changes
  const handleSettingChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit Job to Backend
  const handleProcess = async () => {
    if (files.length === 0) {
      toast.error('Please upload at least one file before processing.');
      return;
    }

    setProcessing(true);
    setValidationError('');

    // Parse settings according to tool type
    let processedSettings = {};
    try {
      if (toolId === 'split') {
        processedSettings = { pages: settings.pages };
      } else if (toolId === 'crop') {
        if (settings.xPercent !== undefined) {
          processedSettings = {
            xPercent: settings.xPercent,
            yPercent: settings.yPercent,
            widthPercent: settings.widthPercent,
            heightPercent: settings.heightPercent,
            x: parseFloat(settings.x) || 0,
            y: parseFloat(settings.y) || 0,
            left: parseFloat(settings.x) || 0,
            top: parseFloat(settings.y) || 0,
            width: parseFloat(settings.width) || 0,
            height: parseFloat(settings.height) || 0
          };
        } else {
          processedSettings = {
            x: parseFloat(settings.x) || 0,
            y: parseFloat(settings.y) || 0,
            left: parseFloat(settings.x) || 0,
            top: parseFloat(settings.y) || 0,
            width: parseFloat(settings.width) || 0,
            height: parseFloat(settings.height) || 0
          };
        }
      } else if (toolId === 'rotate') {
        processedSettings = { angle: parseInt(settings.angle, 10) };
      } else if (toolId === 'reorder') {
        processedSettings = { order: settings.order.split(',').map(s => parseInt(s.trim(), 10)) };
      } else if (toolId === 'delete') {
        processedSettings = { pagesToRemove: settings.pagesToRemove.split(',').map(s => parseInt(s.trim(), 10)) };
      } else if (toolId === 'watermark') {
        processedSettings = {
          text: settings.text,
          fontSize: parseInt(settings.fontSize, 10),
          opacity: parseFloat(settings.opacity),
          rotation: parseInt(settings.rotation, 10),
          color: [
            parseInt(settings.colorRed, 10),
            parseInt(settings.colorGreen, 10),
            parseInt(settings.colorBlue, 10)
          ]
        };
      } else if (toolId === 'protect') {
        if (!settings.password) {
          throw new Error('A security password is required.');
        }
        processedSettings = { password: settings.password };
      } else if (toolId === 'convert') {
        if (!settings.targetFormat) {
          throw new Error('A target format selection is required.');
        }
        processedSettings = { targetFormat: settings.targetFormat };
      } else if (toolId === 'resize') {
        processedSettings = {
          width: settings.width ? parseInt(settings.width, 10) : null,
          height: settings.height ? parseInt(settings.height, 10) : null,
          maintainAspectRatio: settings.maintainAspectRatio !== false
        };
      } else if (toolId === 'flip') {
        processedSettings = {
          direction: settings.direction || 'horizontal'
        };
      }
    } catch (err) {
      setValidationError(err.message || 'Invalid parameters entered');
      setProcessing(false);
      return;
    }

    try {
      // 1. Direct in-browser processing with zero API calls
      const localFiles = files.filter(f => f.file).map(f => f.file);
      if (localFiles.length > 0) {
        const first = files[0];
        const isImg = first.mimetype?.startsWith('image/') ||
          ['.png', '.jpg', '.jpeg', '.webp'].some(ext => first.originalName?.toLowerCase().endsWith(ext));

        let result;
        if (toolId === 'img2pdf') {
          result = await convertImagesToPdfDirectly(localFiles);
        } else if (isImg && toolId !== 'merge') {
          result = await processImageDirectly(localFiles[0], toolId, processedSettings);
        } else {
          result = await processPdfDirectly(localFiles, toolId, processedSettings);
        }

        downloadBlob(result.blob, result.filename);
        const url = URL.createObjectURL(result.blob);
        setDownloadResult({
          url,
          filename: result.filename,
          blob: result.blob
        });

        // Save record to local history with zero API dependency
        try {
          const historyItem = {
            _id: 'local_' + Date.now(),
            type: toolId,
            status: 'completed',
            createdAt: new Date().toISOString(),
            inputFiles: files.map((f) => ({ originalName: f.originalName, size: f.size })),
            outputFile: { filename: result.filename, size: result.blob.size }
          };
          const existing = JSON.parse(localStorage.getItem('pdf_job_history') || '[]');
          localStorage.setItem('pdf_job_history', JSON.stringify([historyItem, ...existing.slice(0, 49)]));
        } catch (e) {
          // Ignore localStorage errors
        }

        toast.success(`Processed & downloaded "${result.filename}" directly without API!`);
        setProcessing(false);
        return;
      }

      toast.error('Please upload at least one file to process.');
      setProcessing(false);
    } catch (err) {
      console.error('Processing error:', err);
      toast.error(err.message || 'Error processing file');
      setProcessing(false);
    }
  };

  if (!config) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-32 text-center">
        <h2 className="text-2xl font-bold text-white">Tool not found</h2>
        <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>Go back home</span>
        </Link>
      </div>
    );
  }

  const Icon = config.icon;

  return (
    <div className="w-full">
      <ToolHeader />

      <div className="w-full px-4 pb-8">
        {/* Main Workspace Box matching pdfresizer.com */}
        <div
          className="border border-zinc-700/30 rounded-b-xl shadow-2xl"
          style={{ backgroundColor: '#2d3035', padding: '20px' }}
        >
          <div className="text-left mb-6">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {config.title}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400 max-w-3xl leading-relaxed">{config.desc}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            {/* Left Column: Step 1 Upload / Preview */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/20 text-[10px] font-bold text-blue-400">1</span>
                <h2 className="text-base font-bold text-white">Upload your file</h2>
              </div>

              <div className="rounded-xl border border-dashed border-zinc-600/40 p-6 bg-zinc-900/20">
                {files.length > 0 && toolId === 'crop' ? (
                  <div className="space-y-4">
                    <VisualCropper
                      filename={files[0].filename}
                      previewUrl={files[0].previewUrl}
                      onChange={(crop) => {
                        setSettings(prev => ({
                          ...prev,
                          xPercent: crop.xPercent,
                          yPercent: crop.yPercent,
                          widthPercent: crop.widthPercent,
                          heightPercent: crop.heightPercent
                        }));
                      }}
                    />
                    <div className="flex justify-between items-center pt-4 border-t border-white/5">
                      <span className="text-xs text-muted-foreground truncate max-w-[200px] sm:max-w-sm">
                        Selected file: <strong>{files[0].originalName}</strong>
                      </span>
                      <button
                        onClick={() => setFiles([])}
                        className="text-xs font-semibold text-rose-400 hover:underline"
                      >
                        Change File
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <UploadZone
                      files={files}
                      setFiles={setFiles}
                      accept={allowedAccept}
                      maxFiles={config.maxFiles}
                      label={allowedLabel}
                    />

                    {toolId === 'convert' && (
                      <div className="pt-6 border-t border-white/10">
                        <h3 className="text-base font-bold text-white mb-4">Convert PDF to other formats</h3>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { label: 'PDF to JPG', from: 'pdf', to: 'jpg' },
                            { label: 'PDF to PNG', from: 'pdf', to: 'png' },
                            { label: 'PDF to PowerPoint', from: 'pdf', to: 'pptx' },
                            { label: 'PDF to Text', from: 'pdf', to: 'txt' },
                            { label: 'PDF to HTML', from: 'pdf', to: 'html' },
                            { label: 'PDF to WebP', from: 'pdf', to: 'webp' }
                          ].map((item, idx) => (
                            <Link key={idx} href={`/tools/convert?from=${item.from}&to=${item.to}`}>
                              <div className="flex items-center justify-center py-4 px-6 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-primary/30 transition-all text-sm font-semibold text-zinc-300 hover:text-primary cursor-pointer text-center select-none shadow-sm hover:shadow-primary/5">
                                {item.label}
                              </div>
                            </Link>
                          ))}
                        </div>

                        <h3 className="text-base font-bold text-white mt-8 mb-4">Convert other formats to PDF</h3>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { label: 'JPG to PDF', from: 'jpg', to: 'pdf' },
                            { label: 'PNG to PDF', from: 'png', to: 'pdf' },
                            { label: 'DOCX to PDF', from: 'docx', to: 'pdf' },
                            { label: 'PPTX to PDF', from: 'pptx', to: 'pdf' },
                            { label: 'XLSX to PDF', from: 'xlsx', to: 'pdf' },
                            { label: 'HTML to PDF', from: 'html', to: 'pdf' }
                          ].map((item, idx) => (
                            <Link key={idx} href={`/tools/convert?from=${item.from}&to=${item.to}`}>
                              <div className="flex items-center justify-center py-4 px-6 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-primary/30 transition-all text-sm font-semibold text-zinc-300 hover:text-primary cursor-pointer text-center select-none shadow-sm hover:shadow-primary/5">
                                {item.label}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Step 2 Settings & Actions */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent">2</span>
                <h2 className="text-lg font-bold text-white">Customize &amp; Process</h2>
              </div>

              <div
                className="rounded-2xl border border-white/5 bg-zinc-900/45 backdrop-blur-xl glow-card flex flex-col justify-between gap-6"
                style={{ padding: '24px' }}
              >
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-6 flex items-center gap-2 " style={{ marginBottom: '8px' }}>
                    <Settings className="h-4 w-4 text-primary" />
                    <span>Options</span>
                  </h3>

                  {/* Dynamic configurator forms */}
                  {files.length === 0 ? (
                    <div
                      className="text-center text-sm text-zinc-500 border border-dashed border-white/5 rounded-xl bg-black/10"
                      style={{ padding: '48px 24px' }}
                    >
                      Please upload a file in Step 1 to show options.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* SPLIT CONFIG */}
                      {toolId === 'split' && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-300">Pages to keep</label>
                          <input
                            type="text"
                            name="pages"
                            value={settings.pages}
                            onChange={handleSettingChange}
                            placeholder="e.g. 1-3, 5, 7"
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                          />
                          <span className="text-[11px] text-zinc-400 block leading-normal">
                            Tip: Write page numbers you want to extract. For example, <strong>1-3</strong> gets pages 1, 2, and 3. Use commas to separate page numbers (e.g. <strong>1, 3, 5</strong>).
                          </span>
                        </div>
                      )}

                      {/* CROP CONFIG */}
                      {toolId === 'crop' && (
                        <div className="space-y-3">
                          <div className="rounded-xl border border-white/5 bg-black/20 p-3 text-xs text-zinc-400 space-y-2">
                            <p className="font-bold text-white mb-1 flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                              <span>Visual Area Active</span>
                            </p>
                            <p className="text-[11px]">Drag the crop box on the left page image to adjust the crop area.</p>
                          </div>
                        </div>
                      )}

                      {/* ROTATE CONFIG */}
                      {toolId === 'rotate' && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-300">Rotate Pages</label>
                          <select
                            name="angle"
                            value={settings.angle}
                            onChange={handleSettingChange}
                            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                          >
                            <option value={90}>90° (Quarter turn right)</option>
                            <option value={180}>180° (Upside down)</option>
                            <option value={270}>270° (Quarter turn left)</option>
                          </select>
                          <span className="text-[11px] text-zinc-400 block">Choose how much you want to turn the pages.</span>
                        </div>
                      )}

                      {/* REORDER CONFIG */}
                      {toolId === 'reorder' && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-300">New Page Order</label>
                          <input
                            type="text"
                            name="order"
                            value={settings.order}
                            onChange={handleSettingChange}
                            placeholder="e.g. 2, 0, 1"
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                          />
                          <span className="text-[11px] text-zinc-400 block leading-normal">
                            Use zero-based numbers. E.g. if you have 3 pages: <strong>0</strong> is the 1st page, <strong>1</strong> is the 2nd page, and <strong>2</strong> is the 3rd page. Enter them in the order you want, separated by commas.
                          </span>
                        </div>
                      )}

                      {/* DELETE CONFIG */}
                      {toolId === 'delete' && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-300">Pages to remove</label>
                          <input
                            type="text"
                            name="pagesToRemove"
                            value={settings.pagesToRemove}
                            onChange={handleSettingChange}
                            placeholder="e.g. 1, 3"
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                          />
                          <span className="text-[11px] text-zinc-400 block leading-normal">
                            Enter the page numbers (starting at 0 for the first page) that you want to delete.
                          </span>
                        </div>
                      )}

                      {/* WATERMARK CONFIG */}
                      {toolId === 'watermark' && (
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-300">Text to print</label>
                            <input
                              type="text"
                              name="text"
                              value={settings.text}
                              onChange={handleSettingChange}
                              className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-white focus:border-primary focus:outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-zinc-300">Size</label>
                              <input
                                type="number"
                                name="fontSize"
                                value={settings.fontSize}
                                onChange={handleSettingChange}
                                className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-white focus:border-primary focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-zinc-300">Fading (0.1 to 1)</label>
                              <input
                                type="number"
                                name="opacity"
                                step="0.1"
                                min="0.1"
                                max="1"
                                value={settings.opacity}
                                onChange={handleSettingChange}
                                className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-white focus:border-primary focus:outline-none"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-300">Slant (Degrees)</label>
                            <input
                              type="number"
                              name="rotation"
                              value={settings.rotation}
                              onChange={handleSettingChange}
                              className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-white focus:border-primary focus:outline-none"
                            />
                          </div>
                        </div>
                      )}

                      {/* PASSWORD PROTECT CONFIG */}
                      {toolId === 'protect' && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-300">Choose a Password</label>
                          <input
                            type="password"
                            name="password"
                            value={settings.password}
                            onChange={handleSettingChange}
                            placeholder="e.g. MySecret123"
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                          />
                          <span className="text-[11px] text-zinc-400 block leading-normal">
                            Anyone who tries to open the downloaded PDF will need to type this password.
                          </span>
                        </div>
                      )}

                      {/* CONVERT CONFIG */}
                      {toolId === 'convert' && (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-zinc-300">Convert to Format</label>
                            <select
                              name="targetFormat"
                              value={settings.targetFormat || ''}
                              onChange={handleSettingChange}
                              className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                            >
                              {(() => {
                                const file = files[0];
                                const ext = file ? '.' + file.originalName.split('.').pop().toLowerCase() : '';
                                const conversionMap = {
                                  '.pdf': [
                                    { value: 'txt', label: 'Plain Text (.txt)' },
                                    { value: 'html', label: 'Web Page (.html)' },
                                    { value: 'pptx', label: 'PowerPoint Presentation (.pptx)' },
                                    { value: 'png', label: 'PNG Images (ZIP)' },
                                    { value: 'jpg', label: 'JPEG Images (ZIP)' },
                                    { value: 'webp', label: 'WebP Images (ZIP)' }
                                  ],
                                  '.docx': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'txt', label: 'Plain Text (.txt)' },
                                    { value: 'html', label: 'Web Page (.html)' }
                                  ],
                                  '.txt': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'html', label: 'Web Page (.html)' }
                                  ],
                                  '.html': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'txt', label: 'Plain Text (.txt)' }
                                  ],
                                  '.png': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'jpg', label: 'JPEG Image (.jpg)' },
                                    { value: 'webp', label: 'WebP Image (.webp)' }
                                  ],
                                  '.jpg': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'png', label: 'PNG Image (.png)' },
                                    { value: 'webp', label: 'WebP Image (.webp)' }
                                  ],
                                  '.jpeg': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'png', label: 'PNG Image (.png)' },
                                    { value: 'webp', label: 'WebP Image (.webp)' }
                                  ],
                                  '.webp': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'png', label: 'PNG Image (.png)' },
                                    { value: 'jpg', label: 'JPEG Image (.jpg)' }
                                  ],
                                  '.epub': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' }
                                  ],
                                  '.odt': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' }
                                  ],
                                  '.xlsx': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' }
                                  ],
                                  '.pptx': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' }
                                  ],
                                  '.gif': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'png', label: 'PNG Image (.png)' },
                                    { value: 'jpg', label: 'JPEG Image (.jpg)' },
                                    { value: 'webp', label: 'WebP Image (.webp)' }
                                  ],
                                  '.svg': [
                                    { value: 'pdf', label: 'PDF Document (.pdf)' },
                                    { value: 'png', label: 'PNG Image (.png)' },
                                    { value: 'jpg', label: 'JPEG Image (.jpg)' },
                                    { value: 'webp', label: 'WebP Image (.webp)' }
                                  ]
                                };
                                const options = conversionMap[ext] || [];
                                return options.map(opt => (
                                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ));
                              })()}
                            </select>
                          </div>
                        </div>
                      )}

                      {/* COMPRESS QUALITY SLIDER FOR IMAGES */}
                      {toolId === 'compress' && files[0] && !files[0].originalName.toLowerCase().endsWith('.pdf') && (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="text-xs font-bold text-zinc-300">Compression Quality</label>
                            <span className="text-xs text-primary font-bold">{settings.quality || 75}%</span>
                          </div>
                          <input
                            type="range"
                            name="quality"
                            min="10"
                            max="100"
                            value={settings.quality || 75}
                            onChange={handleSettingChange}
                            className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary"
                          />
                          <span className="text-[11px] text-zinc-400 block">Lower quality results in smaller file size.</span>
                        </div>
                      )}

                      {/* RESIZE CONFIG */}
                      {toolId === 'resize' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-zinc-300">Width (px)</label>
                              <input
                                type="number"
                                name="width"
                                value={settings.width || ''}
                                onChange={handleSettingChange}
                                className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-white focus:border-primary focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-zinc-300">Height (px)</label>
                              <input
                                type="number"
                                name="height"
                                value={settings.height || ''}
                                onChange={handleSettingChange}
                                className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-white focus:border-primary focus:outline-none"
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pt-2">
                            <input
                              type="checkbox"
                              name="maintainAspectRatio"
                              id="maintainAspectRatio"
                              checked={settings.maintainAspectRatio !== false}
                              onChange={(e) => setSettings(prev => ({ ...prev, maintainAspectRatio: e.target.checked }))}
                              className="rounded border-white/10 bg-black/20 text-primary focus:ring-0"
                            />
                            <label htmlFor="maintainAspectRatio" className="text-xs font-bold text-zinc-300 cursor-pointer">
                              Maintain Aspect Ratio
                            </label>
                          </div>
                        </div>
                      )}

                      {/* FLIP CONFIG */}
                      {toolId === 'flip' && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-300">Direction</label>
                          <select
                            name="direction"
                            value={settings.direction || 'horizontal'}
                            onChange={handleSettingChange}
                            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                          >
                            <option value="horizontal">Horizontal (Flop)</option>
                            <option value="vertical">Vertical (Flip)</option>
                            <option value="both">Both (180° Rotate)</option>
                          </select>
                        </div>
                      )}

                      {/* MERGE, COMPRESS, PDF2IMG, IMG2PDF CONFIG */}
                      {(toolId === 'merge' || (toolId === 'compress' && files[0] && files[0].originalName.toLowerCase().endsWith('.pdf')) || toolId === 'pdf2img' || toolId === 'img2pdf') && (
                        <div className="text-xs text-zinc-400 bg-black/10 p-3 rounded-lg border border-white/5">
                          Everything looks good! No extra configuration is needed for this tool. Just click the button below to process.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions footer */}
                <div className="mt-8 space-y-3">
                  {validationError && (
                    <p className="text-xs font-medium text-rose-400 flex items-center gap-1">
                      <span className="shrink-0">&times;</span>
                      <span>{validationError}</span>
                    </p>
                  )}

                  <button
                    disabled={files.length === 0 || processing}
                    onClick={handleProcess}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-30 disabled:pointer-events-none disabled:scale-100"
                  >
                    {processing ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        <span>Processing directly in browser...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Start Process Now</span>
                      </>
                    )}
                  </button>

                  {downloadResult && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-3 mt-4">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                        <Sparkles className="h-4 w-4" />
                        <span>Processing Complete!</span>
                      </div>
                      <p className="text-xs text-zinc-300">
                        Your file <strong>{downloadResult.filename}</strong> has been processed 100% in your browser.
                      </p>
                      <button
                        type="button"
                        onClick={() => downloadBlob(downloadResult.blob, downloadResult.filename)}
                        className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-bold text-white transition-colors"
                      >
                        <FileDown className="h-4 w-4" />
                        <span>Download File Again</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* Google AdSense Banner */}
          <AdBanner adSlot="4471594325" />
        </div>
      </div>
    </div>
  );
}
