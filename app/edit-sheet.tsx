"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * One panel over the page, for changing a family. It is drawn outside the row,
 * which is sized to fit the screen and would otherwise hold the panel inside it.
 */
export function EditSheet({
  title,
  onClose,
  canLeave,
  children,
}: {
  title: string;
  onClose: () => void;
  /** A tap outside closes it only while there is nothing to lose. */
  canLeave: boolean;
  children: ReactNode;
}) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Not a field, so the keyboard stays away until someone wants to type.
    sheetRef.current?.focus({ preventScroll: true });
    const view = window.visualViewport;
    if (!view) return;
    // Keeps the panel above the phone's keyboard.
    const lift = () => {
      const hidden = Math.max(0, window.innerHeight - view.height - view.offsetTop);
      overlayRef.current?.style.setProperty("--keyboard", `${Math.round(hidden)}px`);
    };
    lift();
    view.addEventListener("resize", lift);
    view.addEventListener("scroll", lift);
    return () => {
      view.removeEventListener("resize", lift);
      view.removeEventListener("scroll", lift);
    };
  }, []);

  function handleKeys(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const stops = [
      ...(sheetRef.current?.querySelectorAll<HTMLElement>(
        "button:not(:disabled), input:not(:disabled)",
      ) ?? []),
    ];
    const first = stops.at(0);
    const last = stops.at(-1);
    const at = document.activeElement;
    if (event.shiftKey && (at === first || at === sheetRef.current)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && at === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return createPortal(
    <div
      ref={overlayRef}
      className="confirm-overlay edit-overlay"
      role="presentation"
      onKeyDown={handleKeys}
      onClick={(event) => {
        if (event.target === event.currentTarget && canLeave) onClose();
      }}
    >
      <section
        ref={sheetRef}
        className="confirm-dialog confirm-dialog-safe edit-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
        tabIndex={-1}
      >
        <h2 id="edit-title">{title}</h2>
        {children}
      </section>
    </div>,
    // With the other sheets, so a question about the change can open on top of it.
    document.querySelector("main.app-shell") ?? document.body,
  );
}
