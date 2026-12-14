"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  label: string;
  hint?: string;
  value: string | null;
  onChange: (dataUrl: string | null) => void;
};

/** Shorter pad — draw near the guide line at the bottom. */
const CSS_HEIGHT = 110;

function prepCtx(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const dpr = Math.max(window.devicePixelRatio || 1, 1);
  const cssWidth = canvas.clientWidth || 520;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(CSS_HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 2.4;
  // Transparent pixels — must not cover the scanned line/label in the PDF.
  ctx.clearRect(0, 0, cssWidth, CSS_HEIGHT);
  return { ctx, cssWidth };
}

export default function SignaturePad({ label, hint, value, onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = useState(Boolean(value));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prepared = prepCtx(canvas);
    if (!prepared) return;
    const { ctx, cssWidth } = prepared;

    if (value) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, cssWidth, CSS_HEIGHT);
        ctx.drawImage(img, 0, 0, cssWidth, CSS_HEIGHT);
        setHasInk(true);
      };
      img.src = value;
    } else {
      setHasInk(false);
    }
  }, [value]);

  function pointFromEvent(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function emit() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange(canvas.toDataURL("image/png"));
    setHasInk(true);
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const p = pointFromEvent(e);
    if (!canvas || !ctx || !p) return;
    canvas.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = p;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    const p = pointFromEvent(e);
    if (!ctx || !p || !last.current) return;
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  }

  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    emit();
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cssWidth = canvas.clientWidth || 520;
    ctx.clearRect(0, 0, cssWidth, CSS_HEIGHT);
    setHasInk(false);
    onChange(null);
  }

  return (
    <div className="signature-field">
      <div className="signature-head">
        <span className="label">{label}</span>
        <button type="button" className="signature-clear" onClick={clear}>
          נקה
        </button>
      </div>
      <canvas
        ref={canvasRef}
        className="signature-canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      <p className="hint">
        {hint ?? "ציירו חתימה עם העכבר או האצבע"}
        {hasInk ? " · נשמרה" : ""}
      </p>
    </div>
  );
}
