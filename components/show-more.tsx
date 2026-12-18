"use client";

import { isValidElement, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Nombre d'éléments affichés à la fois, comme le nombre de profils suivis. */
export const PAGE_SIZE = 7;

export function ShowMore({ children, label }: { children: ReactNode[]; label: string }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const listRef = useRef<HTMLDivElement>(null);
  const pendingAnchor = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function revealAnchor() {
      const id = window.location.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      const list = listRef.current;
      if (!target || !list) return;

      const index = Array.from(list.children).findIndex((child) => child.contains(target));
      if (index >= visibleCount) {
        pendingAnchor.current = target;
        setVisibleCount(index + 1);
      }
    }

    revealAnchor();
    window.addEventListener("hashchange", revealAnchor);
    return () => window.removeEventListener("hashchange", revealAnchor);
  }, [visibleCount, children]);

  useLayoutEffect(() => {
    if (pendingAnchor.current && !pendingAnchor.current.closest("[hidden]")) {
      pendingAnchor.current.scrollIntoView();
      pendingAnchor.current = null;
    }
  }, [visibleCount]);

  return (
    <div className="space-y-3">
      <div ref={listRef} className="space-y-3">
        {children.map((child, index) => (
          <div
            key={isValidElement(child) && child.key != null ? child.key : index}
            hidden={index >= visibleCount}
          >
            {child}
          </div>
        ))}
      </div>
      {visibleCount < children.length && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`Afficher plus de ${label}`}
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
        >
          Afficher plus
        </Button>
      )}
    </div>
  );
}
