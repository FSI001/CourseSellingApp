"use client";

import { useEffect } from "react";

/**
 * Adds the warm blur to the header only once the page has moved. The header
 * itself stays a server component; this only flips a class on it.
 */
export function HeaderScroll() {
  useEffect(() => {
    const header = document.querySelector("[data-site-header]");
    if (!header) return;

    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return null;
}
