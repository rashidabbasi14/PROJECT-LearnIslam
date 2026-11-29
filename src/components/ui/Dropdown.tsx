"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import styles from "./dropdown.module.css";

export type DropdownOption = {
  value: string;
  label: string;
  content?: ReactNode;
};

export default function Dropdown({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  triggerClassName = "",
  menuPlacement = "auto",
}: {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  triggerClassName?: string;
  menuPlacement?: "auto" | "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuPosition, setMenuPosition] = useState<{ vertical: "top" | "bottom"; horizontal: "left" | "right"; maxHeight: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    optionRefs.current[activeIndex]?.focus();
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) {
      setMenuPosition(null);
      return;
    }
    let frame = 0;
    const positionMenu = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!trigger || !menu) return;

      const gap = 7;
      const menuHeight = menu.scrollHeight;
      const menuWidth = menu.getBoundingClientRect().width;
      const availableAbove = Math.max(0, trigger.top - gap - 8);
      const availableBelow = Math.max(0, window.innerHeight - trigger.bottom - gap - 8);
      let vertical: "top" | "bottom";
      if (menuPlacement === "top" && availableAbove >= Math.min(menuHeight, 180)) vertical = "top";
      else if (menuPlacement === "bottom" && availableBelow >= Math.min(menuHeight, 180)) vertical = "bottom";
      else if (availableBelow >= menuHeight || availableBelow >= availableAbove) vertical = "bottom";
      else vertical = "top";

      const availableHeight = vertical === "top" ? availableAbove : availableBelow;
      const maxHeight = Math.max(100, Math.min(340, window.innerHeight * .55, availableHeight));
      const spaceToRight = window.innerWidth - trigger.left - 8;
      const spaceToLeft = trigger.right - 8;
      const horizontal = menuWidth <= spaceToRight || spaceToRight >= spaceToLeft ? "left" : "right";
      setMenuPosition({ vertical, horizontal, maxHeight });
    };
    const schedulePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(positionMenu);
    };
    schedulePosition();
    window.addEventListener("resize", schedulePosition);
    document.addEventListener("scroll", schedulePosition, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedulePosition);
      document.removeEventListener("scroll", schedulePosition, true);
    };
  }, [menuPlacement, open, options.length]);

  function showOptions(index = selectedIndex) {
    setActiveIndex(index);
    setOpen(true);
  }

  function choose(option: DropdownOption) {
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleOptionKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | undefined;
    if (event.key === "ArrowDown") nextIndex = Math.min(options.length - 1, index + 1);
    if (event.key === "ArrowUp") nextIndex = Math.max(0, index - 1);
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = options.length - 1;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
    if (nextIndex !== undefined) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      optionRefs.current[nextIndex]?.focus();
    }
  }

  return <div ref={rootRef} data-menu-placement={menuPosition?.vertical ?? menuPlacement} data-menu-horizontal={menuPosition?.horizontal ?? "left"} data-menu-positioned={menuPosition ? "true" : "false"} className={`${styles.dropdown} ${className}`} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  }}>
    <button
      ref={triggerRef}
      type="button"
      className={`${styles.trigger} ${triggerClassName}`}
      aria-label={ariaLabel}
      aria-haspopup="listbox"
      aria-expanded={open}
      onClick={() => open ? setOpen(false) : showOptions()}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          showOptions();
        }
      }}
    >
      <div className={styles.value}>{selectedOption?.content ?? selectedOption?.label ?? "Choose"}</div>
      <Icon name="chevron" size={15} />
    </button>
    {open && <div ref={menuRef} className={styles.menu} style={{ maxHeight: menuPosition?.maxHeight }} role="listbox" aria-label={ariaLabel}>
      {options.map((option, index) => <button
        ref={(element) => { optionRefs.current[index] = element; }}
        key={option.value}
        type="button"
        className={styles.option}
        role="option"
        aria-selected={option.value === value}
        title={option.label}
        onClick={() => choose(option)}
        onKeyDown={(event) => handleOptionKeyDown(event, index)}
      >{option.content ?? option.label}</button>)}
    </div>}
  </div>;
}
