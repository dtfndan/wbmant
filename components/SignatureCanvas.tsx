"use client";

import { useEffect, useRef, useState } from 'react';

interface SignatureCanvasProps {
  onSignature: (hasSignature: boolean) => void;
  width?: number;
  height?: number;
}

export default function SignatureCanvas({ onSignature, width = 240, height = 80 }: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Dark blue stroke color like artifact (#1e3a5f)
        ctx.strokeStyle = '#1e3a5f';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
      }
    }
  }, []);

  const getPos = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (x - rect.left) * (canvas.width / rect.width),
      y: (y - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDraw = (e: any) => {
    e.preventDefault();
    isDrawing.current = true;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: any) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    setHasDrawn(true);
    onSignature(true);
  };

  const endDraw = () => {
    isDrawing.current = false;
  };

  const clear = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
      setHasDrawn(false);
      onSignature(false);
    }
  };

  return (
    <div>
      <div className="signature-wrapper">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="signature-canvas"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
        {!hasDrawn && (
          <p className="signature-placeholder">Firme aquí</p>
        )}
      </div>
      <button 
        onClick={(e) => { e.preventDefault(); clear(); }} 
        style={{
          background: 'none',
          border: 'none',
          color: '#2563eb',
          fontSize: '0.875rem',
          fontWeight: 600,
          cursor: 'pointer',
          padding: '0.5rem 0',
          marginTop: '0.25rem'
        }}
      >
        Limpiar
      </button>
    </div>
  );
}
