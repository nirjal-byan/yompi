"use client";

import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface DropdownProps<T extends string> {
  label: string;
  value: T;
  options: Array<DropdownOption<T>>;
  onChange: (value: T) => void;
  variant?: "pill" | "field";
  align?: "left" | "right";
  placeholder?: string;
  id?: string;
  invalid?: boolean;
  className?: string;
}

const TRIGGER_CLASS = {
  pill: "h-10 rounded-full border-border-soft px-4 font-semibold hover:bg-surface-muted",
  field: "h-12 w-full justify-between rounded-lg border-border px-3 hover:border-foreground",
} as const;

export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "pill",
  align = "right",
  placeholder = "Select",
  id,
  invalid,
  className,
}: DropdownProps<T>) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, selectedIndex));

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);

    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open]);

  function openMenu() {
    setActiveIndex(Math.max(0, selectedIndex));
    setOpen(true);
  }

  function choose(index: number) {
    onChange(options[index].value);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" || event.key === "Tab") return setOpen(false);
    if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) return;
    event.preventDefault();

    if (!open) return openMenu();
    if (event.key === "ArrowDown") setActiveIndex((index) => (index + 1) % options.length);
    else if (event.key === "ArrowUp") {
      setActiveIndex((index) => (index - 1 + options.length) % options.length);
    } else choose(activeIndex);
  }

  return (
    <div
      ref={rootRef}
      className={cn("relative", variant === "field" && "w-full", className)}
      onKeyDown={onKeyDown}
    >
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={cn(
          "flex items-center gap-2 border bg-surface text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          TRIGGER_CLASS[variant],
          invalid && "border-red-600",
          open && variant === "field" && "border-foreground",
        )}
      >
        <span className={cn("truncate", selectedIndex < 0 && "text-muted")}>
          {selectedIndex >= 0 ? options[selectedIndex].label : placeholder}
        </span>
        <svg
          viewBox="0 0 12 12"
          width="12"
          height="12"
          aria-hidden
          className={cn("shrink-0 transition-transform", open && "rotate-180")}
        >
          <path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className={cn(
            "mascot-pop absolute top-full z-50 mt-2 max-h-64 min-w-40 overflow-y-auto rounded-2xl border border-border-soft bg-surface p-1.5 shadow-lg",
            variant === "field" ? "inset-x-0" : align === "right" ? "right-0" : "left-0",
          )}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              onPointerEnter={() => setActiveIndex(index)}
              onClick={() => choose(index)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2 text-sm",
                index === activeIndex && "bg-surface-muted",
                option.value === value && "font-semibold",
              )}
            >
              {option.label}
              {option.value === value && (
                <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden className="shrink-0">
                  <path
                    d="M2 6.5l2.5 2.5L10 3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
