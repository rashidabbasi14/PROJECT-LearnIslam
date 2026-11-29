"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import styles from "./mobile-scroll-rail.module.css";

type ScrollState = { top: number; height: number; value: number; max: number; visible: boolean };
type DragState = { pointerId: number; startY: number; startScroll: number; travel: number; max: number };

const initialState: ScrollState = { top: 0, height: 150, value: 0, max: 0, visible: false };

export default function MobileScrollRail() {
  const [scrollState, setScrollState] = useState(initialState);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    const scroller = document.scrollingElement ?? document.documentElement;
    if (!track) return;

    const viewportHeight = window.innerHeight;
    const max = Math.max(scroller.scrollHeight - viewportHeight, 0);
    const trackHeight = track.clientHeight;
    if (max === 0 || trackHeight === 0) {
      setScrollState({ ...initialState, height: trackHeight });
      return;
    }

    const height = Math.min(trackHeight, Math.max(55, (viewportHeight / scroller.scrollHeight) * trackHeight));
    const travel = Math.max(trackHeight - height, 0);
    const scroll = Math.min(max, Math.max(0, scroller.scrollTop));
    setScrollState({ top: (scroll / max) * travel, height, value: Math.round((scroll / max) * 100), max, visible: true });
  }, []);

  useEffect(() => {
    let frame = 0;
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateScrollState);
    };
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleUpdate);
    resizeObserver?.observe(document.documentElement);
    if (document.body) resizeObserver?.observe(document.body);
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.visualViewport?.addEventListener("resize", scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.visualViewport?.removeEventListener("resize", scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, [updateScrollState]);

  function setScrollPosition(scrollTop: number) {
    const scroller = document.scrollingElement ?? document.documentElement;
    scroller.scrollTop = Math.max(0, Math.min(scrollState.max, scrollTop));
  }

  function handleTrackPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!scrollState.visible || event.target === thumbRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const travel = track.clientHeight - scrollState.height;
    const position = event.clientY - track.getBoundingClientRect().top - scrollState.height / 2;
    setScrollPosition((position / Math.max(travel, 1)) * scrollState.max);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!scrollState.visible) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const track = trackRef.current;
    const scroller = document.scrollingElement ?? document.documentElement;
    if (!track) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startScroll: scroller.scrollTop,
      travel: track.clientHeight - scrollState.height,
      max: scrollState.max,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setScrollPosition(drag.startScroll + ((event.clientY - drag.startY) / Math.max(drag.travel, 1)) * drag.max);
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const scroller = document.scrollingElement ?? document.documentElement;
    const page = Math.max(160, window.innerHeight * 0.8);
    if (event.key === "ArrowDown") setScrollPosition(scroller.scrollTop + 48);
    else if (event.key === "ArrowUp") setScrollPosition(scroller.scrollTop - 48);
    else if (event.key === "PageDown") setScrollPosition(scroller.scrollTop + page);
    else if (event.key === "PageUp") setScrollPosition(scroller.scrollTop - page);
    else if (event.key === "Home") setScrollPosition(0);
    else if (event.key === "End") setScrollPosition(scrollState.max);
    else return;
    event.preventDefault();
  }

  return <div className={`${styles.rail} ${scrollState.visible ? styles.railVisible : ""}`}>
    <div
      ref={trackRef}
      className={styles.track}
      role="scrollbar"
      aria-label="Page scroll position"
      aria-controls="page-content"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={scrollState.value}
      tabIndex={0}
      onPointerDown={handleTrackPointerDown}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={thumbRef}
        className={styles.thumb}
        style={{ height: `${scrollState.height}px`, transform: `translateY(${scrollState.top}px)` }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
      />
    </div>
  </div>;
}
