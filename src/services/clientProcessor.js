import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';

/**
 * Triggers a direct file download in the browser from a Blob.
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * Loads an image File into an HTMLImageElement
 */
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image for processing'));
    };
    img.src = url;
  });
}

/**
 * Process image files 100% in-browser using HTML5 Canvas
 */
export async function processImageDirectly(file, toolId, settings = {}) {
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  let outputMime = file.type || 'image/png';
  let ext = file.name.split('.').pop().toLowerCase();
  let baseName = file.name.replace(/\.[^/.]+$/, '');
  let quality = 0.92;

  switch (toolId) {
    case 'crop': {
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (
        settings.widthPercent !== undefined ||
        settings.heightPercent !== undefined ||
        settings.xPercent !== undefined ||
        settings.yPercent !== undefined
      ) {
        const xPct = Math.max(0, Math.min(100, parseFloat(settings.xPercent) || 0));
        const yPct = Math.max(0, Math.min(100, parseFloat(settings.yPercent) || 0));
        const wPct = Math.max(0, Math.min(100 - xPct, parseFloat(settings.widthPercent) || (100 - xPct)));
        const hPct = Math.max(0, Math.min(100 - yPct, parseFloat(settings.heightPercent) || (100 - yPct)));

        sx = Math.round((img.width * xPct) / 100);
        sy = Math.round((img.height * yPct) / 100);
        sw = Math.round((img.width * wPct) / 100);
        sh = Math.round((img.height * hPct) / 100);
      } else {
        sx = Math.round(parseFloat(settings.left ?? settings.x) || 0);
        sy = Math.round(parseFloat(settings.top ?? settings.y) || 0);
        sw = Math.round(parseFloat(settings.width) || (img.width - sx));
        sh = Math.round(parseFloat(settings.height) || (img.height - sy));
      }

      sx = Math.max(0, Math.min(img.width - 1, sx));
      sy = Math.max(0, Math.min(img.height - 1, sy));
      sw = Math.max(1, Math.min(img.width - sx, sw));
      sh = Math.max(1, Math.min(img.height - sy, sh));

      canvas.width = sw;
      canvas.height = sh;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      break;
    }

    case 'resize': {
      let targetW = parseInt(settings.width, 10) || img.width;
      let targetH = parseInt(settings.height, 10) || img.height;

      if (settings.maintainAspectRatio) {
        const ratio = Math.min(targetW / img.width, targetH / img.height);
        targetW = Math.round(img.width * ratio);
        targetH = Math.round(img.height * ratio);
      }

      canvas.width = targetW;
      canvas.height = targetH;
      ctx.drawImage(img, 0, 0, targetW, targetH);
      break;
    }

    case 'compress': {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      outputMime = 'image/jpeg';
      ext = 'jpg';
      quality = Math.max(0.1, Math.min(1, (parseInt(settings.quality, 10) || 75) / 100));
      break;
    }

    case 'rotate': {
      const angle = parseInt(settings.angle, 10) || 90;
      const rad = (angle * Math.PI) / 180;
      if (angle === 90 || angle === 270) {
        canvas.width = img.height;
        canvas.height = img.width;
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
      }

      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      break;
    }

    case 'flip': {
      canvas.width = img.width;
      canvas.height = img.height;
      if (settings.direction === 'vertical') {
        ctx.scale(1, -1);
        ctx.drawImage(img, 0, -img.height);
      } else {
        ctx.scale(-1, 1);
        ctx.drawImage(img, -img.width, 0);
      }
      break;
    }

    case 'convert': {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const targetFormat = (settings.targetFormat || 'png').toLowerCase();
      if (targetFormat === 'jpg' || targetFormat === 'jpeg') {
        outputMime = 'image/jpeg';
        ext = 'jpg';
      } else if (targetFormat === 'webp') {
        outputMime = 'image/webp';
        ext = 'webp';
      } else {
        outputMime = 'image/png';
        ext = 'png';
      }
      break;
    }

    case 'watermark': {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const text = settings.text || 'CONFIDENTIAL';
      const fontSize = parseInt(settings.fontSize, 10) || Math.round(img.width / 15);
      const opacity = parseFloat(settings.opacity) || 0.3;
      const rotation = parseInt(settings.rotation, 10) || -45;

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.font = `bold ${fontSize}px sans-serif`;
      const red = Array.isArray(settings.color) ? settings.color[0] : (settings.colorRed ?? 128);
      const green = Array.isArray(settings.color) ? settings.color[1] : (settings.colorGreen ?? 128);
      const blue = Array.isArray(settings.color) ? settings.color[2] : (settings.colorBlue ?? 128);
      ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${opacity})`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 0, 0);
      ctx.restore();
      break;
    }

    default:
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, outputMime, quality));
  return {
    blob,
    filename: `${baseName}_processed.${ext}`
  };
}

/**
 * Process PDF files 100% in-browser using pdf-lib
 */
export async function processPdfDirectly(fileList, toolId, settings = {}) {
  if (toolId === 'merge') {
    const mergedDoc = await PDFDocument.create();
    for (const f of fileList) {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const copiedPages = await mergedDoc.copyPages(doc, doc.getPageIndices());
      copiedPages.forEach((page) => mergedDoc.addPage(page));
    }
    const pdfBytes = await mergedDoc.save();
    return {
      blob: new Blob([pdfBytes], { type: 'application/pdf' }),
      filename: `merged_document.pdf`
    };
  }

  const file = fileList[0];
  const bytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes);
  const baseName = file.name.replace(/\.[^/.]+$/, '');

  switch (toolId) {
    case 'crop': {
      const pageCount = pdfDoc.getPageCount();
      for (let i = 0; i < pageCount; i++) {
        const page = pdfDoc.getPage(i);
        const pageWidth = page.getWidth();
        const pageHeight = page.getHeight();

        let cropX = 0;
        let cropY = 0;
        let cropWidth = pageWidth;
        let cropHeight = pageHeight;

        if (settings.widthPercent !== undefined || settings.xPercent !== undefined) {
          cropX = pageWidth * (parseFloat(settings.xPercent || 0) / 100);
          cropWidth = pageWidth * (parseFloat(settings.widthPercent || 100) / 100);
          cropHeight = pageHeight * (parseFloat(settings.heightPercent || 100) / 100);
          cropY = pageHeight * (1 - (parseFloat(settings.yPercent || 0) + parseFloat(settings.heightPercent || 100)) / 100);
        } else {
          cropX = parseFloat(settings.x) || 0;
          cropY = parseFloat(settings.y) || 0;
          cropWidth = parseFloat(settings.width) || pageWidth;
          cropHeight = parseFloat(settings.height) || pageHeight;
        }

        page.setCropBox(cropX, cropY, cropX + cropWidth, cropY + cropHeight);
      }
      break;
    }

    case 'rotate': {
      const angle = parseInt(settings.angle, 10) || 90;
      const pageCount = pdfDoc.getPageCount();
      for (let i = 0; i < pageCount; i++) {
        const page = pdfDoc.getPage(i);
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees((currentRotation + angle) % 360));
      }
      break;
    }

    case 'split': {
      const newDoc = await PDFDocument.create();
      const pageCount = pdfDoc.getPageCount();
      const rawPages = settings.pages;
      let pageNumbers = [];

      if (Array.isArray(rawPages)) {
        pageNumbers = rawPages
          .map((p) => (typeof p === 'number' ? p - 1 : parseInt(String(p).trim(), 10) - 1))
          .filter((p) => !isNaN(p) && p >= 0 && p < pageCount);
      } else {
        const pagesStr = String(rawPages || '1');
        if (pagesStr.includes('-')) {
          const [start, end] = pagesStr.split('-').map((s) => parseInt(s.trim(), 10));
          for (let p = start; p <= end; p++) {
            if (p >= 1 && p <= pageCount) pageNumbers.push(p - 1);
          }
        } else {
          pageNumbers = pagesStr
            .split(',')
            .map((s) => parseInt(s.trim(), 10) - 1)
            .filter((p) => !isNaN(p) && p >= 0 && p < pageCount);
        }
      }

      if (pageNumbers.length === 0) pageNumbers = [0];

      const copied = await newDoc.copyPages(pdfDoc, pageNumbers);
      copied.forEach((p) => newDoc.addPage(p));
      const splitBytes = await newDoc.save();
      return {
        blob: new Blob([splitBytes], { type: 'application/pdf' }),
        filename: `${baseName}_split.pdf`
      };
    }

    case 'delete': {
      const rawPages = settings.pagesToRemove;
      let toRemove = [];

      if (Array.isArray(rawPages)) {
        toRemove = rawPages
          .map((p) => (typeof p === 'number' ? p - 1 : parseInt(String(p).trim(), 10) - 1))
          .filter((p) => !isNaN(p) && p >= 0 && p < pdfDoc.getPageCount());
      } else {
        toRemove = String(rawPages || '1')
          .split(',')
          .map((s) => parseInt(s.trim(), 10) - 1)
          .filter((p) => !isNaN(p) && p >= 0 && p < pdfDoc.getPageCount());
      }

      toRemove = Array.from(new Set(toRemove)).sort((a, b) => b - a); // Remove from end to start

      for (const idx of toRemove) {
        if (pdfDoc.getPageCount() > 1) {
          pdfDoc.removePage(idx);
        }
      }
      break;
    }

    case 'reorder': {
      const newDoc = await PDFDocument.create();
      const rawOrder = settings.order;
      let order = [];

      if (Array.isArray(rawOrder)) {
        order = rawOrder
          .map((p) => (typeof p === 'number' ? p : parseInt(String(p).trim(), 10)))
          .filter((idx) => !isNaN(idx) && idx >= 0 && idx < pdfDoc.getPageCount());
      } else {
        order = String(rawOrder || '')
          .split(',')
          .map((s) => parseInt(s.trim(), 10))
          .filter((idx) => !isNaN(idx) && idx >= 0 && idx < pdfDoc.getPageCount());
      }

      if (order.length > 0) {
        const copied = await newDoc.copyPages(pdfDoc, order);
        copied.forEach((p) => newDoc.addPage(p));
        const reorderBytes = await newDoc.save();
        return {
          blob: new Blob([reorderBytes], { type: 'application/pdf' }),
          filename: `${baseName}_reordered.pdf`
        };
      }
      break;
    }

    case 'watermark': {
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const text = settings.text || 'CONFIDENTIAL';
      const fontSize = parseInt(settings.fontSize, 10) || 50;
      const opacity = parseFloat(settings.opacity) || 0.3;
      const rotation = parseInt(settings.rotation, 10) || -45;

      const red = Array.isArray(settings.color) ? settings.color[0] : (settings.colorRed ?? 128);
      const green = Array.isArray(settings.color) ? settings.color[1] : (settings.colorGreen ?? 128);
      const blue = Array.isArray(settings.color) ? settings.color[2] : (settings.colorBlue ?? 128);

      const pageCount = pdfDoc.getPageCount();
      for (let i = 0; i < pageCount; i++) {
        const page = pdfDoc.getPage(i);
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        const textHeight = font.heightAtSize(fontSize);

        page.drawText(text, {
          x: width / 2 - (textWidth / 2) * Math.cos((rotation * Math.PI) / 180),
          y: height / 2,
          size: fontSize,
          font,
          color: rgb(red / 255, green / 255, blue / 255),
          opacity,
          rotate: degrees(rotation)
        });
      }
      break;
    }

    default:
      break;
  }

  const pdfBytes = await pdfDoc.save();
  return {
    blob: new Blob([pdfBytes], { type: 'application/pdf' }),
    filename: `${baseName}_processed.pdf`
  };
}

/**
 * Convert images directly to PDF in-browser
 */
export async function convertImagesToPdfDirectly(fileList) {
  const pdfDoc = await PDFDocument.create();

  for (const f of fileList) {
    const bytes = await f.arrayBuffer();
    const isPng = f.name.toLowerCase().endsWith('.png') || f.type === 'image/png';
    let image;

    if (isPng) {
      image = await pdfDoc.embedPng(bytes);
    } else {
      image = await pdfDoc.embedJpg(bytes);
    }

    const page = pdfDoc.addPage([image.width, image.height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height
    });
  }

  const pdfBytes = await pdfDoc.save();
  return {
    blob: new Blob([pdfBytes], { type: 'application/pdf' }),
    filename: `converted_images.pdf`
  };
}
