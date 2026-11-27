"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText } from 'lucide-react';

export default function ToolHeader() {
  const pathname = usePathname();

  // Extract active tool from path
  let activeTab = "";
  if (pathname === "/") {
    activeTab = "home";
  } else if (pathname.startsWith("/tools/")) {
    activeTab = pathname.split("/").pop();
  }

  const tabTools = [
    { id: 'resize', name: 'Resize Image' },
    { id: 'crop', name: 'Crop' },
    { id: 'compress', name: 'Compress' },
    { id: 'convert', name: 'Convert' },
    { id: 'watermark', name: 'Watermark' },
    { id: 'rotate', name: 'Rotate' },
    { id: 'flip', name: 'Flip Image' },
    { id: 'merge', name: 'Merge PDF' },
    { id: 'split', name: 'Split PDF' },
    { id: 'reorder', name: 'Reorder PDF' },
    { id: 'delete', name: 'Delete Pages' },
    { id: 'protect', name: 'Protect PDF' },
    { id: 'pdf2img', name: 'PDF to Image' },
    { id: 'img2pdf', name: 'Image to PDF' }
  ];

  return (
    <div className="w-full px-4 pt-4 sticky top-16 z-40 bg-black">

      {/* Horizontal Tabs Menu */}
      <div
        className="flex flex-nowrap rounded-t-lg overflow-x-auto scrollbar-none border border-zinc-700/40"
        style={{ backgroundColor: '#3a3d44' }}
      >
        {tabTools.map((t, index) => {
          const isActive = activeTab === t.id;
          const isFirst = index === 0;
          const isLast = index === tabTools.length - 1;
          return (
            <Link
              key={t.id}
              href={`/tools/${t.id}`}
              className={`px-6 text-sm sm:text-base font-semibold transition-all duration-150 whitespace-nowrap flex-grow text-center border-r border-zinc-800/80 flex items-center justify-center`}
              style={{
                backgroundColor: isActive ? '#2d3035' : '#3e4149',
                color: isActive ? '#ffffff' : '#e4e4e7',
                borderTop: isActive ? '3px solid #3b82f6' : '3px solid transparent',
                height: '60px',
                borderTopLeftRadius: isFirst ? '8px' : '0px',
                borderTopRightRadius: isLast ? '8px' : '0px'
              }}
            >
              {t.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
