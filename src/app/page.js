"use client";

import React from 'react';
import Link from 'next/link';
import ToolHeader from '../components/ToolHeader';
import AdBanner from '../components/AdBanner';

const tools = [
  {
    id: 'resize',
    title: 'Resize Image',
    desc: 'Change image dimensions in pixels by defining custom width and height. Supports maintaining aspect ratio and batch resizing.'
  },
  {
    id: 'crop',
    title: 'Crop PDF or Image',
    desc: 'Visually select a crop region on your PDF document pages or images to easily trim margins and crop photos.'
  },
  {
    id: 'compress',
    title: 'Compress PDF or Image',
    desc: 'Optimize file size dramatically. Compress images with quality sliders, and optimize PDF document structure and internal graphics.'
  },
  {
    id: 'convert',
    title: 'Convert File',
    desc: 'Format converter for converting PDF, Word DOCX, Excel XLSX, PPTX, text, HTML, and images (PNG, JPG, WebP, GIF, SVG) to other formats.'
  },
  {
    id: 'watermark',
    title: 'Watermark PDF or Image',
    desc: 'Apply custom text overlays or confidentiality stamps to images or PDF pages with custom angle, size, and opacity.'
  },
  {
    id: 'rotate',
    title: 'Rotate PDF or Image',
    desc: 'Rotate PDF pages or mirror/turn images 90, 180, or 270 degrees in batch. Clean up scanned layouts instantly.'
  },
  {
    id: 'flip',
    title: 'Flip Image',
    desc: 'Mirror your images vertically or horizontally in batch mode. Quick and clean native reflection.'
  },
  {
    id: 'merge',
    title: 'Merge PDF',
    desc: 'Combine multiple PDF files into a single document. Upload your files, drag and drop to arrange them, and download the merged result.'
  },
  {
    id: 'split',
    title: 'Split PDF',
    desc: 'Extract specific pages or page ranges from a PDF into a new, smaller document. Or split every page of the document into separate PDFs.'
  },
  {
    id: 'reorder',
    title: 'Reorder Pages',
    desc: 'Rearrange, sort, or drag-and-drop the page sequence of your PDF. Enter custom page sequences to match your desired structure.'
  },
  {
    id: 'delete',
    title: 'Delete Pages',
    desc: 'Quickly remove selected pages from your PDF file before sharing or downloading.'
  },
  {
    id: 'protect',
    title: 'Password Protect PDF',
    desc: 'Secure your PDF files by adding open passwords. Only users with the password will be able to read or decrypt the file contents.'
  },
  {
    id: 'pdf2img',
    title: 'PDF to Image',
    desc: 'Extract every page of a PDF document as a clean, high-resolution PNG image, packaged together into a standard ZIP folder.'
  },
  {
    id: 'img2pdf',
    title: 'Image to PDF',
    desc: 'Compile single or multiple images (PNG, JPEG, WebP, GIF, SVG) into a single properly structured PDF document.'
  }
];

export default function Home() {
  return (
    <div className="w-full">
      <ToolHeader />

      <div className="w-full px-4 pb-8">
        {/* Main Workspace Box matching pdfresizer.com */}
        <div
          className="border border-zinc-700/30 p-8 rounded-b-xl shadow-2xl"
          style={{ backgroundColor: '#2d3035' }}
        >
          <div className="text-left mb-8 max-w-4xl" style={{ padding: '16px 16px' }}>
            <h1 className="text-3xl font-bold text-white tracking-tight" style={{ padding: '16px 0px' }}>
              Free Online Image and PDF Editor
            </h1>
            <p className="mt-4 text-sm sm:text-base text-zinc-300 leading-relaxed">
              iLoveIMG & PDF clone provides a free suite of high-performance tools that lets you resize, crop, rotate,
              compress, convert, and watermark images and PDF documents directly in your browser. No software to install,
              no registration required — just upload your files and get results in seconds.
            </p>
          </div>

          <div className="border-t border-zinc-700/50 pt-8" style={{ padding: '16px 16px' }}>
            <h2 className="text-xl font-bold text-white mb-6 tracking-tight">
              Image & PDF Tools
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tools.map((tool) => (
                <div
                  key={tool.id}
                  className="bg-[#34383f] border border-zinc-700/60 rounded-xl hover:bg-[#3d424b] hover:border-zinc-600 transition-all duration-150 shadow-md"
                  style={{ padding: '24px' }}
                >
                  <Link
                    href={`/tools/${tool.id}`}
                    className="text-lg font-bold text-[#58a6ff] hover:text-[#79c0ff] hover:underline transition-colors duration-150"
                  >
                    {tool.title}
                  </Link>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    {tool.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Google AdSense Banner */}
            <AdBanner adSlot="1000000001" />
          </div>
        </div>
      </div>
    </div>
  );
}
