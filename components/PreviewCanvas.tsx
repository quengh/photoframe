import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { ImageMetadata, AppSettings } from '../types';

interface PreviewCanvasProps {
  imageUrl: string | null;
  metadata: ImageMetadata;
  settings: AppSettings;
}

export const PreviewCanvas = forwardRef<{ download: () => void }, PreviewCanvasProps>(
  ({ imageUrl, metadata, settings }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Expose download method
    useImperativeHandle(ref, () => ({
      download: () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = `lenslog-${Date.now()}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.95);
        link.click();
      }
    }));

    useEffect(() => {
      if (!imageUrl || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageUrl;

      const render = () => {
        // Calculate dimensions
        const originalWidth = img.width;
        const originalHeight = img.height;

        // Border calculations
        const borderWidthPx = Math.round(originalWidth * (settings.borderWidth / 100));
        // Ensure bottom padding is at least as big as border width to avoid awkward look
        // But also respect the slider.
        const userBottomPaddingPx = Math.round(originalHeight * (settings.bottomPadding / 100));
        const effectiveBottom = Math.max(userBottomPaddingPx, borderWidthPx);
        
        const canvasWidth = originalWidth + (borderWidthPx * 2);
        const canvasHeight = originalHeight + borderWidthPx + effectiveBottom;

        // Set canvas size
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;

        // Draw Background
        ctx.fillStyle = settings.backgroundColor;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Draw Image
        ctx.drawImage(img, borderWidthPx, borderWidthPx);

        // --- Typography Config ---
        const baseFontSize = (originalWidth * 0.025) * (settings.fontSize / 100); 
        const smallFontSize = baseFontSize * 0.7;
        const largeFontSize = baseFontSize * 1.2;

        ctx.fillStyle = settings.textColor;
        ctx.textBaseline = 'top';

        // Layout Constants
        const textMargin = borderWidthPx; // Align with image edge
        // Start text area just below the image
        const textAreaStartY = borderWidthPx + originalHeight + (effectiveBottom * 0.15);

        // --- Left Block: Camera & Lens ---
        let leftCursorY = textAreaStartY;
        
        // 1. Camera Model (Bold)
        if (settings.showCamera && metadata.camera) {
             ctx.font = `700 ${largeFontSize}px 'Inter', sans-serif`;
             ctx.fillText(metadata.camera, textMargin, leftCursorY);
             leftCursorY += (largeFontSize * 1.4);
        }

        // 2. Lens (Regular)
        if (settings.showLens && metadata.lens) {
             ctx.font = `400 ${baseFontSize}px 'Inter', sans-serif`;
             ctx.fillText(metadata.lens, textMargin, leftCursorY);
        }

        // --- Right Block: Settings & Date ---
        let rightCursorY = textAreaStartY;

        // 1. Technical Settings (ISO, Shutter, etc)
        if (settings.showSettings) {
            const parts = [
             metadata.focalLength,
             metadata.aperture,
             metadata.shutterSpeed,
             metadata.iso
            ].filter(Boolean); // Remove empty strings
            
            if (parts.length > 0) {
                const text = parts.join('  |  ');
                ctx.font = `500 ${baseFontSize}px 'Inter', sans-serif`;
                const metrics = ctx.measureText(text);
                ctx.fillText(text, canvasWidth - textMargin - metrics.width, rightCursorY);
                rightCursorY += (baseFontSize * 1.5);
            }
        }
        
        // 2. Date
        if (settings.showDate && metadata.date) {
             ctx.font = `400 ${smallFontSize}px 'Inter', sans-serif`;
             const metrics = ctx.measureText(metadata.date);
             
             // If we didn't print settings, align date to top of block
             // Check if settings were actually printed (not just enabled)
             const hasSettings = settings.showSettings && [metadata.focalLength, metadata.aperture, metadata.shutterSpeed, metadata.iso].some(Boolean);
             const y = hasSettings ? rightCursorY : textAreaStartY;
             
             ctx.fillText(metadata.date, canvasWidth - textMargin - metrics.width, y + (baseFontSize * 0.1));
        }

        // --- Bottom Center: Caption ---
        if (settings.showCaption && settings.caption) {
            ctx.font = `italic 400 ${baseFontSize}px 'Inter', serif`;
            ctx.fillStyle = settings.textColor; 
            
            // Center in the available space between image bottom and canvas bottom
            // Or just a fixed offset? Let's center it vertically in the remaining space roughly
            const captionY = textAreaStartY + (effectiveBottom * 0.45);
            
            const text = settings.caption;
            const metrics = ctx.measureText(text);
            const x = (canvasWidth - metrics.width) / 2;
            
            ctx.fillText(text, x, captionY);
        }
      };

      img.onload = () => {
          // Wait for fonts to be ready to ensure correct measurement
          document.fonts.ready.then(() => {
              render();
          });
      };
      
      // Safety fallback if fonts take too long or onload missed
      setTimeout(render, 100);

    }, [imageUrl, metadata, settings]);

    return (
      <div className="w-full h-full flex items-center justify-center">
        <canvas 
          ref={canvasRef} 
          className="max-w-full max-h-full shadow-lg object-contain"
        />
      </div>
    );
  }
);

PreviewCanvas.displayName = "PreviewCanvas";