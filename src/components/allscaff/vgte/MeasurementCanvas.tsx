/**
 * MeasurementCanvas
 *
 * The core measurement interaction surface for the VGTE.
 *
 * The user experience is intentionally simple:
 *   1. Tap point 1
 *   2. Tap point 2
 *   3. See the measurement
 *   4. Drag either point to adjust
 *   5. Pinch to zoom, drag to pan
 *   6. Undo / Add another / Save
 *
 * The user never sees pixel coordinates, scale mathematics, or confidence tiers.
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { useRef, useEffect, useCallback, useState } from 'react';
import type { ImagePoint, VGTEScaleReference } from '../../../data/adviser/vgte-types';
import {
  pixelDistance,
  pixelsToMetres,
  formatMeasurement,
  makeVGTEId,
} from '../../../data/adviser/vgte-measurement';
import { calculateImageEstimate, applyScaleReference } from '../../../data/adviser/vgte-scale';

// ─── TYPES ────────────────────────────────────────────────────────────────────

interface MeasurementPoint {
  /** Image coordinates */
  image: ImagePoint;
  /** Screen coordinates (for rendering) */
  screen: { x: number; y: number };
}

interface ActiveMeasurement {
  id: string;
  pointA: MeasurementPoint | null;
  pointB: MeasurementPoint | null;
  /** Pixel distance in image space */
  pixelDist: number;
  /** Metres (null if no scale) */
  metres: number | null;
}

interface SavedMeasurement {
  id: string;
  pointA: MeasurementPoint;
  pointB: MeasurementPoint;
  pixelDist: number;
  metres: number | null;
  label: string;
}

interface ViewTransform {
  /** Scale factor (1 = original size) */
  scale: number;
  /** Pan offset in screen pixels */
  offsetX: number;
  offsetY: number;
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const POINT_RADIUS = 14;
const LINE_WIDTH = 2.5;
const HIT_RADIUS = 28; // Larger hit target for touch
const MIN_SCALE = 0.5;
const MAX_SCALE = 8;
const BRAND_YELLOW = '#F5C400';
const POINT_COLOUR = BRAND_YELLOW;
const LINE_COLOUR = BRAND_YELLOW;
const SAVED_COLOUR = 'rgba(245,196,0,0.5)';

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export interface MeasurementCanvasProps {
  /** The image to measure on */
  imageUrl: string;
  /** Scale reference, if one has been set */
  scaleReference: VGTEScaleReference | null;
  /** Called when the user saves a measurement */
  onSave: (measurements: SavedMeasurementResult[]) => void;
  /** Called when the user wants to set a scale reference */
  onSetScale: (pointA: ImagePoint, pointB: ImagePoint) => void;
  /** Called when the user cancels */
  onCancel: () => void;
}

export interface SavedMeasurementResult {
  id: string;
  pointA: ImagePoint;
  pointB: ImagePoint;
  pixelDistance: number;
  metres: number | null;
  label: string;
}

export default function MeasurementCanvas({
  imageUrl,
  scaleReference,
  onSave,
  onSetScale,
  onCancel,
}: MeasurementCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const imageLoadedRef = useRef(false);

  // View transform (zoom + pan)
  const [transform, setTransform] = useState<ViewTransform>({ scale: 1, offsetX: 0, offsetY: 0 });
  const transformRef = useRef<ViewTransform>({ scale: 1, offsetX: 0, offsetY: 0 });

  // Active measurement being drawn
  const [active, setActive] = useState<ActiveMeasurement>({
    id: makeVGTEId('m', 0),
    pointA: null,
    pointB: null,
    pixelDist: 0,
    metres: null,
  });
  const activeRef = useRef(active);

  // Saved measurements (completed in this session)
  const [saved, setSaved] = useState<SavedMeasurement[]>([]);
  const savedRef = useRef<SavedMeasurement[]>([]);

  // Interaction state
  const draggingRef = useRef<'A' | 'B' | 'pan' | null>(null);
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const measurementCountRef = useRef(0);

  // Sync refs
  useEffect(() => { activeRef.current = active; }, [active]);
  useEffect(() => { savedRef.current = saved; }, [saved]);
  useEffect(() => { transformRef.current = transform; }, [transform]);

  // ── Image loading ──────────────────────────────────────────────────────────

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;
      imageLoadedRef.current = true;
      fitImageToCanvas();
      draw();
    };
    img.src = imageUrl;
  }, [imageUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  function fitImageToCanvas() {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const scaleX = canvas.width / img.naturalWidth;
    const scaleY = canvas.height / img.naturalHeight;
    const scale = Math.min(scaleX, scaleY, 1);
    const offsetX = (canvas.width - img.naturalWidth * scale) / 2;
    const offsetY = (canvas.height - img.naturalHeight * scale) / 2;
    const t = { scale, offsetX, offsetY };
    transformRef.current = t;
    setTransform(t);
  }

  // ── Coordinate conversion ──────────────────────────────────────────────────

  function screenToImage(sx: number, sy: number): ImagePoint {
    const t = transformRef.current;
    return {
      x: (sx - t.offsetX) / t.scale,
      y: (sy - t.offsetY) / t.scale,
    };
  }

  function imageToScreen(ix: number, iy: number): { x: number; y: number } {
    const t = transformRef.current;
    return {
      x: ix * t.scale + t.offsetX,
      y: iy * t.scale + t.offsetY,
    };
  }

  function getCanvasPos(e: MouseEvent | Touch): { x: number; y: number } {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  // ── Hit testing ────────────────────────────────────────────────────────────

  function hitTestPoint(
    sx: number,
    sy: number,
    point: MeasurementPoint | null,
  ): boolean {
    if (!point) return false;
    const dx = sx - point.screen.x;
    const dy = sy - point.screen.y;
    return Math.sqrt(dx * dx + dy * dy) <= HIT_RADIUS;
  }

  // ── Drawing ────────────────────────────────────────────────────────────────

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const t = transformRef.current;
    const act = activeRef.current;
    const svd = savedRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw image
    if (img && imageLoadedRef.current) {
      ctx.drawImage(
        img,
        t.offsetX,
        t.offsetY,
        img.naturalWidth * t.scale,
        img.naturalHeight * t.scale,
      );
    } else {
      ctx.fillStyle = 'hsl(var(--muted))';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Draw saved measurements (dimmed)
    for (const m of svd) {
      const sA = imageToScreen(m.pointA.image.x, m.pointA.image.y);
      const sB = imageToScreen(m.pointB.image.x, m.pointB.image.y);
      drawLine(ctx, sA, sB, SAVED_COLOUR, LINE_WIDTH);
      drawPoint(ctx, sA, SAVED_COLOUR, POINT_RADIUS * 0.8);
      drawPoint(ctx, sB, SAVED_COLOUR, POINT_RADIUS * 0.8);
      // Label
      const midX = (sA.x + sB.x) / 2;
      const midY = (sA.y + sB.y) / 2 - 14;
      drawLabel(ctx, m.label, midX, midY, 'rgba(245,196,0,0.7)');
    }

    // Draw active measurement
    if (act.pointA) {
      const sA = imageToScreen(act.pointA.image.x, act.pointA.image.y);
      drawPoint(ctx, sA, POINT_COLOUR, POINT_RADIUS);

      if (act.pointB) {
        const sB = imageToScreen(act.pointB.image.x, act.pointB.image.y);
        drawLine(ctx, sA, sB, LINE_COLOUR, LINE_WIDTH);
        drawPoint(ctx, sB, POINT_COLOUR, POINT_RADIUS);

        // Measurement label
        const midX = (sA.x + sB.x) / 2;
        const midY = (sA.y + sB.y) / 2 - 18;
        const label = act.metres !== null
          ? `${act.metres.toFixed(2)}m`
          : `${Math.round(act.pixelDist)}px`;
        drawLabel(ctx, label, midX, midY, BRAND_YELLOW);
      }
    }

    // Instruction overlay (when no points placed yet)
    if (!act.pointA && svd.length === 0) {
      drawInstruction(ctx, canvas.width, canvas.height, 'Tap to place first point');
    } else if (act.pointA && !act.pointB) {
      drawInstruction(ctx, canvas.width, canvas.height, 'Tap to place second point');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function drawPoint(
    ctx: CanvasRenderingContext2D,
    pos: { x: number; y: number },
    colour: string,
    radius: number,
  ) {
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.strokeStyle = '#1e1e1e';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawLine(
    ctx: CanvasRenderingContext2D,
    a: { x: number; y: number },
    b: { x: number; y: number },
    colour: string,
    width: number,
  ) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.setLineDash([6, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawLabel(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    colour: string,
  ) {
    ctx.font = 'bold 14px Inter, sans-serif';
    const metrics = ctx.measureText(text);
    const pad = 6;
    ctx.fillStyle = 'rgba(30,30,30,0.85)';
    ctx.beginPath();
    ctx.roundRect(
      x - metrics.width / 2 - pad,
      y - 14,
      metrics.width + pad * 2,
      22,
      4,
    );
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y - 3);
  }

  function drawInstruction(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    text: string,
  ) {
    ctx.font = '15px Inter, sans-serif';
    const metrics = ctx.measureText(text);
    const pad = 12;
    const bw = metrics.width + pad * 2;
    const bh = 36;
    const bx = (w - bw) / 2;
    const by = h - bh - 20;
    ctx.fillStyle = 'rgba(30,30,30,0.75)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, by + bh / 2);
  }

  // Re-draw whenever state changes
  useEffect(() => { draw(); }, [active, saved, transform, draw]);

  // ── Pointer interaction ────────────────────────────────────────────────────

  function handleTap(sx: number, sy: number) {
    const act = activeRef.current;

    // Check if tapping an existing point to drag
    if (hitTestPoint(sx, sy, act.pointA)) {
      draggingRef.current = 'A';
      return;
    }
    if (hitTestPoint(sx, sy, act.pointB)) {
      draggingRef.current = 'B';
      return;
    }

    const imgPt = screenToImage(sx, sy);
    const screenPt = { x: sx, y: sy };

    if (!act.pointA) {
      // Place first point
      const newActive = { ...act, pointA: { image: imgPt, screen: screenPt } };
      activeRef.current = newActive;
      setActive(newActive);
    } else if (!act.pointB) {
      // Place second point — compute measurement
      const pixels = pixelDistance(act.pointA.image, imgPt);
      const result = scaleReference
        ? applyScaleReference(act.pointA.image, imgPt, scaleReference)
        : calculateImageEstimate(act.pointA.image, imgPt);

      const newActive = {
        ...act,
        pointB: { image: imgPt, screen: screenPt },
        pixelDist: pixels,
        metres: result.metres,
      };
      activeRef.current = newActive;
      setActive(newActive);
    }
  }

  function handleDrag(sx: number, sy: number) {
    const act = activeRef.current;
    const dragging = draggingRef.current;
    if (!dragging || dragging === 'pan') return;

    const imgPt = screenToImage(sx, sy);
    const screenPt = { x: sx, y: sy };

    let newActive: ActiveMeasurement;
    if (dragging === 'A' && act.pointB) {
      const pixels = pixelDistance(imgPt, act.pointB.image);
      const result = scaleReference
        ? applyScaleReference(imgPt, act.pointB.image, scaleReference)
        : calculateImageEstimate(imgPt, act.pointB.image);
      newActive = {
        ...act,
        pointA: { image: imgPt, screen: screenPt },
        pixelDist: pixels,
        metres: result.metres,
      };
    } else if (dragging === 'B' && act.pointA) {
      const pixels = pixelDistance(act.pointA.image, imgPt);
      const result = scaleReference
        ? applyScaleReference(act.pointA.image, imgPt, scaleReference)
        : calculateImageEstimate(act.pointA.image, imgPt);
      newActive = {
        ...act,
        pointB: { image: imgPt, screen: screenPt },
        pixelDist: pixels,
        metres: result.metres,
      };
    } else if (dragging === 'A') {
      newActive = { ...act, pointA: { image: imgPt, screen: screenPt } };
    } else {
      return;
    }

    activeRef.current = newActive;
    setActive(newActive);
  }

  function handlePan(dx: number, dy: number) {
    const t = transformRef.current;
    const newT = { ...t, offsetX: t.offsetX + dx, offsetY: t.offsetY + dy };
    transformRef.current = newT;
    setTransform(newT);
  }

  // ── Mouse events ───────────────────────────────────────────────────────────

  function onMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    const pos = getCanvasPos(e.nativeEvent);
    const act = activeRef.current;

    if (hitTestPoint(pos.x, pos.y, act.pointA)) {
      draggingRef.current = 'A';
    } else if (hitTestPoint(pos.x, pos.y, act.pointB)) {
      draggingRef.current = 'B';
    } else {
      draggingRef.current = 'pan';
      lastTouchRef.current = pos;
    }
  }

  function onMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const pos = getCanvasPos(e.nativeEvent);
    if (draggingRef.current === 'pan' && lastTouchRef.current) {
      handlePan(pos.x - lastTouchRef.current.x, pos.y - lastTouchRef.current.y);
      lastTouchRef.current = pos;
    } else if (draggingRef.current === 'A' || draggingRef.current === 'B') {
      handleDrag(pos.x, pos.y);
    }
  }

  function onMouseUp(e: React.MouseEvent<HTMLCanvasElement>) {
    const pos = getCanvasPos(e.nativeEvent);
    if (draggingRef.current === null) {
      handleTap(pos.x, pos.y);
    } else if (draggingRef.current === 'pan' && lastTouchRef.current) {
      const dx = Math.abs(pos.x - lastTouchRef.current.x);
      const dy = Math.abs(pos.y - lastTouchRef.current.y);
      if (dx < 5 && dy < 5) {
        // Treat as tap
        handleTap(pos.x, pos.y);
      }
    }
    draggingRef.current = null;
    lastTouchRef.current = null;
  }

  function onWheel(e: React.WheelEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const pos = getCanvasPos(e.nativeEvent);
    const t = transformRef.current;
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, t.scale * delta));
    // Zoom towards cursor
    const newOffsetX = pos.x - (pos.x - t.offsetX) * (newScale / t.scale);
    const newOffsetY = pos.y - (pos.y - t.offsetY) * (newScale / t.scale);
    const newT = { scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY };
    transformRef.current = newT;
    setTransform(newT);
  }

  // ── Touch events ───────────────────────────────────────────────────────────

  function onTouchStart(e: React.TouchEvent<HTMLCanvasElement>) {
    e.preventDefault();
    if (e.touches.length === 2) {
      // Pinch start
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      pinchStartRef.current = { dist, scale: transformRef.current.scale };
      draggingRef.current = null;
    } else if (e.touches.length === 1) {
      const pos = getCanvasPos(e.touches[0]);
      lastTouchRef.current = pos;
      const act = activeRef.current;
      if (hitTestPoint(pos.x, pos.y, act.pointA)) {
        draggingRef.current = 'A';
      } else if (hitTestPoint(pos.x, pos.y, act.pointB)) {
        draggingRef.current = 'B';
      } else {
        draggingRef.current = 'pan';
      }
    }
  }

  function onTouchMove(e: React.TouchEvent<HTMLCanvasElement>) {
    e.preventDefault();
    if (e.touches.length === 2 && pinchStartRef.current) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const ratio = dist / pinchStartRef.current.dist;
      const newScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, pinchStartRef.current.scale * ratio),
      );
      const t = transformRef.current;
      const midX = (t0.clientX + t1.clientX) / 2;
      const midY = (t0.clientY + t1.clientY) / 2;
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const cx = (midX - rect.left) * (canvas.width / rect.width);
        const cy = (midY - rect.top) * (canvas.height / rect.height);
        const newOffsetX = cx - (cx - t.offsetX) * (newScale / t.scale);
        const newOffsetY = cy - (cy - t.offsetY) * (newScale / t.scale);
        const newT = { scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY };
        transformRef.current = newT;
        setTransform(newT);
      }
    } else if (e.touches.length === 1) {
      const pos = getCanvasPos(e.touches[0]);
      if (draggingRef.current === 'pan' && lastTouchRef.current) {
        handlePan(pos.x - lastTouchRef.current.x, pos.y - lastTouchRef.current.y);
        lastTouchRef.current = pos;
      } else if (draggingRef.current === 'A' || draggingRef.current === 'B') {
        handleDrag(pos.x, pos.y);
      }
    }
  }

  function onTouchEnd(e: React.TouchEvent<HTMLCanvasElement>) {
    e.preventDefault();
    if (e.changedTouches.length === 1 && pinchStartRef.current === null) {
      const pos = getCanvasPos(e.changedTouches[0]);
      if (draggingRef.current === 'pan' && lastTouchRef.current) {
        const dx = Math.abs(pos.x - lastTouchRef.current.x);
        const dy = Math.abs(pos.y - lastTouchRef.current.y);
        if (dx < 10 && dy < 10) {
          handleTap(pos.x, pos.y);
        }
      } else if (draggingRef.current === null) {
        handleTap(pos.x, pos.y);
      }
    }
    pinchStartRef.current = null;
    draggingRef.current = null;
    lastTouchRef.current = null;
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  function handleUndo() {
    if (active.pointB) {
      const newActive = { ...active, pointB: null, pixelDist: 0, metres: null };
      setActive(newActive);
    } else if (active.pointA) {
      const newActive = { ...active, pointA: null };
      setActive(newActive);
    } else if (saved.length > 0) {
      setSaved(prev => prev.slice(0, -1));
    }
  }

  function handleAddAnother() {
    if (!active.pointA || !active.pointB) return;
    measurementCountRef.current += 1;
    const label = `Measurement ${saved.length + 1}`;
    const newSaved: SavedMeasurement = {
      id: active.id,
      pointA: active.pointA,
      pointB: active.pointB,
      pixelDist: active.pixelDist,
      metres: active.metres,
      label,
    };
    setSaved(prev => [...prev, newSaved]);
    setActive({
      id: makeVGTEId('m', measurementCountRef.current),
      pointA: null,
      pointB: null,
      pixelDist: 0,
      metres: null,
    });
  }

  function handleSave() {
    const results: SavedMeasurementResult[] = [];

    // Include any completed active measurement
    if (active.pointA && active.pointB) {
      results.push({
        id: active.id,
        pointA: active.pointA.image,
        pointB: active.pointB.image,
        pixelDistance: active.pixelDist,
        metres: active.metres,
        label: `Measurement ${saved.length + 1}`,
      });
    }

    // Include all saved measurements
    for (const m of saved) {
      results.push({
        id: m.id,
        pointA: m.pointA.image,
        pointB: m.pointB.image,
        pixelDistance: m.pixelDist,
        metres: m.metres,
        label: m.label,
      });
    }

    if (results.length > 0) {
      onSave(results);
    }
  }

  function handleSetScale() {
    if (active.pointA && active.pointB) {
      onSetScale(active.pointA.image, active.pointB.image);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  const hasPoints = active.pointA !== null;
  const hasBothPoints = active.pointA !== null && active.pointB !== null;
  const hasSomething = hasBothPoints || saved.length > 0;
  const noScale = !scaleReference;

  const measurementDisplay = hasBothPoints
    ? (active.metres !== null
        ? `${active.metres.toFixed(2)}m`
        : `${Math.round(active.pixelDist)}px`)
    : null;

  return (
    <div className="flex flex-col h-full bg-[hsl(var(--background))]">
      {/* Canvas */}
      <div className="relative flex-1 overflow-hidden touch-none">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full cursor-crosshair"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onWheel={onWheel}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{ touchAction: 'none' }}
        />
      </div>

      {/* Measurement readout */}
      {measurementDisplay && (
        <div className="px-4 py-2 bg-[hsl(var(--card))] border-t border-[hsl(var(--border))]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[hsl(var(--muted-foreground))]">Measurement</span>
            <span className="text-xl font-bold text-[hsl(var(--primary))]">
              {measurementDisplay}
            </span>
          </div>
          {noScale && hasBothPoints && (
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              Set a scale reference to convert to metres
            </p>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="px-4 py-3 bg-[hsl(var(--card))] border-t border-[hsl(var(--border))] space-y-2">
        {/* Primary actions */}
        <div className="flex gap-2">
          {hasBothPoints && (
            <>
              <button
                onClick={handleAddAnother}
                className="flex-1 py-2.5 text-sm font-medium rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition-colors"
              >
                Add another
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2.5 text-sm font-bold rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity"
              >
                Save
              </button>
            </>
          )}
          {!hasBothPoints && hasSomething && (
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 text-sm font-bold rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity"
            >
              Save {saved.length} measurement{saved.length !== 1 ? 's' : ''}
            </button>
          )}
        </div>

        {/* Secondary actions */}
        <div className="flex gap-2">
          {hasPoints && (
            <button
              onClick={handleUndo}
              className="flex-1 py-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
              Undo
            </button>
          )}
          {hasBothPoints && noScale && (
            <button
              onClick={handleSetScale}
              className="flex-1 py-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
              Set scale
            </button>
          )}
          <button
            onClick={onCancel}
            className="flex-1 py-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// Re-export for use in tests
export type { SavedMeasurement, ActiveMeasurement, ViewTransform };
export { formatMeasurement };
