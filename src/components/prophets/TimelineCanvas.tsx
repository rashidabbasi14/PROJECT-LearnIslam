"use client";

import {
  createContext, useContext, useEffect, useLayoutEffect, useRef, useState,
  type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject,
} from "react";
import GlossaryText from "@/components/ui/GlossaryText";
import styles from "./prophets.module.css";

export type TimelineCamera = { zoom: number; left: number };
type Point = { x: number; y: number };
type CameraMove = TimelineCamera & { anchor?: { canvasY: number; clientY: number } };
type Gesture =
  | { kind: "drag"; origin: Point; left: number; pageTop: number }
  | { kind: "pinch"; anchor: Point; distance: number; zoom: number };

const minimumZoom = 0.28;
const maximumZoom = 2.4;
const GestureContext = createContext<RefObject<boolean> | null>(null);

function clampZoom(zoom: number) {
  return Math.max(minimumZoom, Math.min(maximumZoom, zoom));
}

function applyCamera(viewport: HTMLDivElement, camera: CameraMove) {
  viewport.scrollLeft = camera.left;
  if (camera.anchor) {
    const { canvasY, clientY } = camera.anchor;
    const deltaY = viewport.getBoundingClientRect().top + canvasY * camera.zoom - clientY;
    window.scrollBy({ top: deltaY, behavior: "instant" });
  }
}

export function TimelineCanvas({
  children, canvasRef, className, label, heading, helperText, rail, railWidth = 0, endActionLabel, actions,
  savedCamera, onCameraChange, initialMinimumZoom = minimumZoom, centerOnFit = false,
}: {
  children: ReactNode;
  canvasRef: RefObject<HTMLDivElement | null>;
  className: string;
  label: string;
  heading?: ReactNode;
  helperText?: string;
  endActionLabel?: string;
  actions?: ReactNode;
  rail?: ReactNode;
  railWidth?: number;
  savedCamera?: TimelineCamera;
  onCameraChange: (camera: TimelineCamera) => void;
  initialMinimumZoom?: number;
  centerOnFit?: boolean;
}) {
  const headerRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0, viewportWidth: 0 });
  const measuredSize = useRef(size);
  const [zoom, setZoom] = useState(savedCamera?.zoom ?? 1);
  const [dragging, setDragging] = useState(false);
  const initialCamera = useRef(savedCamera);
  const currentZoom = useRef(zoom);
  const pendingCamera = useRef<CameraMove | null>(null);
  const hasInteracted = useRef(Boolean(savedCamera));
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const blockPress = useRef(false);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    const header = headerRef.current;
    if (!viewport || !canvas) return;

    function measure() {
      if (!viewport || !canvas) return;
      viewport.style.setProperty("--timeline-header-height", `${header?.offsetHeight ?? 0}px`);
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      const viewportWidth = viewport.clientWidth;
      if (!width || !height || !viewportWidth) return;
      const previous = measuredSize.current;
      if (previous.width === width && previous.height === height && previous.viewportWidth === viewportWidth) return;
      measuredSize.current = { width, height, viewportWidth };
      setSize(measuredSize.current);

      const saved = initialCamera.current;
      if (saved) {
        pendingCamera.current = saved;
        initialCamera.current = undefined;
      } else if (!hasInteracted.current) {
        const fit = Math.min(1, Math.max(initialMinimumZoom, viewportWidth / width));
        currentZoom.current = fit;
        pendingCamera.current = {
          zoom: fit,
          left: centerOnFit ? Math.max(0, (width * fit - viewportWidth) / 2) : 0,
        };
        setZoom(fit);
      }
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(canvas);
    if (header) observer.observe(header);
    return () => observer.disconnect();
  }, [canvasRef, centerOnFit, initialMinimumZoom]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const camera = pendingCamera.current;
    if (!viewport || !camera || !size.width || camera.zoom !== zoom) return;
    pendingCamera.current = null;
    applyCamera(viewport, camera);
    onCameraChange({ zoom, left: viewport.scrollLeft });
  });

  function readCamera() {
    const viewport = viewportRef.current!;
    return pendingCamera.current ?? { zoom: currentZoom.current, left: viewport.scrollLeft };
  }

  function moveCamera(camera: CameraMove) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    hasInteracted.current = true;
    if (camera.zoom === zoom) {
      pendingCamera.current = null;
      currentZoom.current = zoom;
      setZoom(zoom);
      applyCamera(viewport, camera);
      return;
    }
    pendingCamera.current = camera;
    currentZoom.current = camera.zoom;
    setZoom(camera.zoom);
  }

  function visibleZoomAnchor(camera: TimelineCamera) {
    const bounds = viewportRef.current?.getBoundingClientRect();
    if (!bounds) return undefined;
    const top = Math.max(bounds.top, headerRef.current?.getBoundingClientRect().bottom ?? 0);
    const bottom = Math.min(bounds.bottom, window.innerHeight);
    if (top >= bottom) return undefined;
    const clientY = (top + bottom) / 2;
    return { canvasY: (clientY - bounds.top) / camera.zoom, clientY };
  }

  function zoomBy(factor: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const camera = readCamera();
    const zoom = clampZoom(camera.zoom * factor);
    const center = viewport.clientWidth / 2;
    moveCamera({
      zoom,
      left: (camera.left + center) * zoom / camera.zoom - center,
      anchor: visibleZoomAnchor(camera),
    });
  }

  function fitWidth() {
    const viewport = viewportRef.current;
    if (!viewport || !size.width) return;
    const zoom = Math.min(1, Math.max(minimumZoom, viewport.clientWidth / size.width));
    moveCamera({
      zoom,
      left: centerOnFit ? Math.max(0, (size.width * zoom - viewport.clientWidth) / 2) : 0,
      anchor: visibleZoomAnchor(readCamera()),
    });
  }

  function jumpToEnd() {
    const viewport = viewportRef.current;
    if (!viewport) return;
    window.scrollBy({ top: viewport.getBoundingClientRect().bottom - window.innerHeight + 24, behavior: "instant" });
  }

  function beginGesture() {
    const [first, second] = pointers.current.values();
    if (!first) {
      gesture.current = null;
      setDragging(false);
      return;
    }
    const camera = readCamera();
    if (!second) {
      gesture.current = { kind: "drag", origin: first, left: camera.left, pageTop: window.scrollY };
      return;
    }
    blockPress.current = true;
    setDragging(true);
    const bounds = viewportRef.current!.getBoundingClientRect();
    gesture.current = {
      kind: "pinch",
      anchor: {
        x: (camera.left + (first.x + second.x) / 2 - bounds.left) / camera.zoom,
        y: ((first.y + second.y) / 2 - bounds.top) / camera.zoom,
      },
      distance: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)),
      zoom: camera.zoom,
    };
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || pointers.current.size >= 2) return;
    if (!pointers.current.size) blockPress.current = false;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    beginGesture();
    if (pointers.current.size === 2) {
      for (const id of pointers.current.keys()) event.currentTarget.setPointerCapture(id);
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || !pointers.current.has(event.pointerId)) return;
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, point);

    if (active.kind === "pinch") {
      const [first, second] = pointers.current.values();
      const distance = Math.hypot(second.x - first.x, second.y - first.y);
      const zoom = clampZoom(active.zoom * distance / active.distance);
      const centerX = (first.x + second.x) / 2 - event.currentTarget.getBoundingClientRect().left;
      moveCamera({
        zoom,
        left: active.anchor.x * zoom - centerX,
        anchor: { canvasY: active.anchor.y, clientY: (first.y + second.y) / 2 },
      });
      return;
    }

    const dx = point.x - active.origin.x;
    const dy = point.y - active.origin.y;
    const touch = event.pointerType === "touch";
    if (!blockPress.current && (touch ? Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy) : Math.hypot(dx, dy) < 7)) return;
    if (!blockPress.current) {
      blockPress.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    moveCamera({ zoom: currentZoom.current, left: active.left - dx });
    if (!touch) window.scrollTo({ top: active.pageTop - dy, behavior: "instant" });
  }

  function endPointer(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointers.current.delete(event.pointerId)) beginGesture();
  }

  const railScale = railWidth ? Math.min(zoom, 1, size.viewportWidth * 0.44 / railWidth) : zoom;

  return (
    <GestureContext.Provider value={blockPress}>
      <header className={styles.timelineHeader} ref={headerRef}>
        {heading}
        <div className={styles.timelineControls}>
          <div className={styles.timelineZoom} role="group" aria-label="Canvas zoom">
            <span className={styles.timelineControlLabel}>Zoom</span>
            <button type="button" aria-label="Zoom out" disabled={zoom <= minimumZoom} onClick={() => zoomBy(1 / 1.2)}>−</button>
            <output aria-label="Zoom level">{Math.round(zoom * 100)}%</output>
            <button type="button" aria-label="Zoom in" disabled={zoom >= maximumZoom} onClick={() => zoomBy(1.2)}>+</button>
          </div>
          <div className={styles.timelineViewActions}>
            {actions}
            <button className={styles.timelineFit} type="button" onClick={fitWidth}>Fit width</button>
            {endActionLabel && (
              <button type="button" className={styles.timelineFit} onClick={jumpToEnd} aria-label={`Jump to ${endActionLabel.toLowerCase()}`}>
                {endActionLabel} <span aria-hidden="true">↓</span>
              </button>
            )}
          </div>
        </div>
        {helperText && (
          <p className={`${styles.treeInstruction} ${styles.timelineHelp}`}>
            <GlossaryText>{helperText}</GlossaryText>
          </p>
        )}
      </header>
      <div
        ref={viewportRef}
        tabIndex={0}
        role="region"
        aria-label={label}
        className={`${styles.timelineViewport} ${dragging ? styles.timelineViewportDragging : ""}`}
        style={rail ? { scrollPaddingLeft: railWidth * railScale + 8 } : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onLostPointerCapture={(event) => { if (event.target === event.currentTarget) endPointer(event); }}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) endPointer(event);
        }}
        onClickCapture={(event) => {
          if (blockPress.current && event.detail !== 0) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onScroll={(event) => {
          onCameraChange({ zoom: currentZoom.current, left: event.currentTarget.scrollLeft });
        }}
      >
        <div className={styles.timelineStage} style={size.width ? { width: size.width * zoom, height: Math.ceil(size.height * zoom) } : undefined}>
          <div className={styles.timelineScene}>
            <div ref={canvasRef} className={className} style={{ transform: `scale(${zoom})` }}>
              {children}
            </div>
          </div>
          {rail && size.width > 0 ? (
            <div className={styles.timelinePinnedRail} style={{ width: railWidth * railScale }}>
              <div
                className={styles.timelineRailContent}
                style={{
                  width: railWidth,
                  height: size.height,
                  transform: `scale(${railScale}, ${zoom})`,
                  "--rail-label-scale": railScale / zoom,
                } as CSSProperties}
              >
                {rail}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </GestureContext.Provider>
  );
}

export function TimelineBand({ children }: { children: ReactNode }) {
  return <div className={styles.timelineBand}>{children}</div>;
}

export function TimelineActionButton({
  children, className, ariaLabel, style, onSelect, onLongPress, personId, familyPersonId, selected,
}: {
  children: ReactNode;
  className: string;
  ariaLabel: string;
  style?: CSSProperties;
  onSelect: (trigger: HTMLButtonElement) => void;
  onLongPress: (trigger: HTMLButtonElement) => void;
  personId?: string;
  familyPersonId?: string;
  selected?: boolean;
}) {
  const blockPress = useContext(GestureContext);
  const timer = useRef<number | undefined>(undefined);
  const start = useRef<Point | null>(null);
  const suppressClick = useRef(false);

  function cancelPress() {
    window.clearTimeout(timer.current);
    start.current = null;
  }

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-label={ariaLabel}
      aria-keyshortcuts="Shift+Enter"
      aria-current={selected || undefined}
      data-person-id={personId}
      data-family-person-id={familyPersonId}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        cancelPress();
        suppressClick.current = false;
        start.current = { x: event.clientX, y: event.clientY };
        const trigger = event.currentTarget;
        timer.current = window.setTimeout(() => {
          if (blockPress?.current) return;
          suppressClick.current = true;
          trigger.focus({ preventScroll: true });
          onLongPress(trigger);
        }, 550);
      }}
      onPointerMove={(event) => {
        if (start.current && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) >= 7) cancelPress();
      }}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
      onPointerLeave={cancelPress}
      onLostPointerCapture={cancelPress}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.shiftKey) {
          event.preventDefault();
          if (!event.repeat) onLongPress(event.currentTarget);
        }
      }}
      onClick={(event) => {
        if (event.detail === 0 || !suppressClick.current) onSelect(event.currentTarget);
        suppressClick.current = false;
      }}
    >
      {children}
    </button>
  );
}
