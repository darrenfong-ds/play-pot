"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { wantsLessMotion } from "./tapped";

const HOLD_MILLISECONDS = 420;
// A finger that moves further than this before the hold is up is scrolling.
const STEADY_PIXELS = 10;
const EDGE_PIXELS = 70;

type Press = { card: HTMLElement; pointer: number; x: number; y: number; timer: number };
type Drag = {
  card: HTMLElement;
  cards: HTMLElement[];
  ids: string[];
  tops: number[];
  heights: number[];
  from: number;
  to: number;
  grabbed: number;
  step: number;
  frame: number;
};

/**
 * Hold a row, then drag it. A tap still opens the row and a swipe still scrolls.
 * `ids` are the rows in the order they are drawn, one per child.
 */
export function ReorderList({
  ids,
  onReorder,
  children,
}: {
  ids: string[];
  onReorder: (ids: string[]) => void;
  children: ReactNode;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const latest = useRef({ ids, onReorder });
  useEffect(() => {
    latest.current = { ids, onReorder };
  });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let press: Press | null = null;
    let drag: Drag | null = null;
    let pointerY = 0;
    let swallowClick = false;

    const letGo = () => {
      if (press) window.clearTimeout(press.timer);
      press = null;
    };

    const follow = () => {
      if (!drag) return;
      const { card, cards, tops, heights, from, step } = drag;
      const last = cards.length - 1;
      const lowest = tops[last] + heights[last] - heights[from] - tops[from];
      const moved = Math.min(
        lowest + 8,
        Math.max(tops[0] - tops[from] - 8, pointerY + window.scrollY - drag.grabbed),
      );
      const top = tops[from] + moved;
      let to = from;
      for (let index = 0; index <= last; index += 1) {
        const middle = tops[index] + heights[index] / 2;
        if (index < from && top < middle) to = Math.min(to, index);
        if (index > from && top + heights[from] > middle) to = Math.max(to, index);
      }
      drag.to = to;
      card.style.transform = `translateY(${moved}px) scale(1.03)`;
      cards.forEach((other, index) => {
        if (other === card) return;
        const shift = index > from && index <= to ? -step : index < from && index >= to ? step : 0;
        other.style.transform = shift ? `translateY(${shift}px)` : "";
      });
    };

    // Runs every frame, so a row held at the edge keeps scrolling a long list.
    const tick = () => {
      if (!drag) return;
      const top = document.querySelector(".status-header")?.getBoundingClientRect().bottom ?? 0;
      const bottom =
        document.querySelector(".entry-dock")?.getBoundingClientRect().top ?? window.innerHeight;
      if (pointerY < top + EDGE_PIXELS) window.scrollBy(0, -6);
      else if (pointerY > bottom - EDGE_PIXELS) window.scrollBy(0, 6);
      follow();
      drag.frame = window.requestAnimationFrame(tick);
    };

    const lift = () => {
      const held = press;
      letGo();
      if (!held || !held.card.isConnected) return;
      const cards = [...list.querySelectorAll<HTMLElement>(":scope > .family-card")];
      const from = cards.indexOf(held.card);
      if (from < 0 || cards.length < 2 || cards.length !== latest.current.ids.length) return;
      // Moving a row in the page would play its arrival again.
      cards.forEach((card) => (card.dataset.settled = ""));
      const boxes = cards.map((card) => card.getBoundingClientRect());
      const gap = boxes[1].top - boxes[0].bottom;
      drag = {
        card: held.card,
        cards,
        ids: latest.current.ids,
        tops: boxes.map((box) => box.top + window.scrollY),
        heights: boxes.map((box) => box.height),
        from,
        to: from,
        grabbed: held.y + window.scrollY,
        step: boxes[from].height + gap,
        frame: 0,
      };
      list.dataset.dragging = "";
      held.card.dataset.lifted = "";
      swallowClick = true;
      navigator.vibrate?.(20);
      drag.frame = window.requestAnimationFrame(tick);
    };

    const finish = (keep: boolean) => {
      letGo();
      if (!drag) return;
      const { card, cards, ids: before, from, to, frame } = drag;
      drag = null;
      window.cancelAnimationFrame(frame);
      const held = card.getBoundingClientRect().top;
      delete list.dataset.dragging;
      if (keep && to !== from) {
        const next = before.filter((_, index) => index !== from);
        next.splice(to, 0, before[from]);
        flushSync(() => latest.current.onReorder(next));
      }
      cards.forEach((other) => (other.style.transform = ""));
      // Settles from where the finger left it.
      const landing = card.animate(
        [
          { transform: `translateY(${held - card.getBoundingClientRect().top}px) scale(1.03)` },
          { transform: "none" },
        ],
        {
          duration: wantsLessMotion() ? 0 : 170,
          easing: "ease-out",
        },
      );
      const settle = () => delete card.dataset.lifted;
      landing.onfinish = settle;
      landing.oncancel = settle;
      window.setTimeout(() => (swallowClick = false), 350);
    };

    const down = (event: PointerEvent) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      swallowClick = false;
      letGo();
      const target = event.target as Element;
      const card = target.closest<HTMLElement>(".family-card");
      // Check-out keeps its own button to itself.
      if (!card || target.closest(".out-button")) return;
      pointerY = event.clientY;
      press = {
        card,
        pointer: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        timer: window.setTimeout(lift, HOLD_MILLISECONDS),
      };
    };
    const move = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      pointerY = event.clientY;
      if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > STEADY_PIXELS) {
        letGo();
      }
    };
    const up = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      if (drag) {
        pointerY = event.clientY;
        follow();
      }
      finish(true);
    };
    const stop = () => finish(false);
    // Once a row is lifted, the finger moves it and not the page.
    const holdPage = (event: TouchEvent) => {
      if (drag && event.cancelable) event.preventDefault();
    };
    const noMenu = (event: Event) => {
      if (press || drag) event.preventDefault();
    };
    const noTap = (event: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
    };

    list.addEventListener("pointerdown", down);
    list.addEventListener("touchmove", holdPage, { passive: false });
    list.addEventListener("contextmenu", noMenu);
    list.addEventListener("click", noTap, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      list.removeEventListener("pointerdown", down);
      list.removeEventListener("touchmove", holdPage);
      list.removeEventListener("contextmenu", noMenu);
      list.removeEventListener("click", noTap, true);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
    };
  }, []);

  return (
    <div ref={listRef} className="family-list">
      {children}
    </div>
  );
}
