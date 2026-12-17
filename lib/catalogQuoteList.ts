"use client";

import { useCallback, useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";

export type QuoteListItem = {
  slug: string;
  brand_slug: string;
  brand_name: string;
  model: string;
  name: string;
  sku: string | null;
  image_url: string | null;
  qty: number;
};

const STORAGE_KEY = "alfa_catalog_quote_list_v1";
const SYNC_EVENT = "alfa:catalog-quote-list-updated";

function readList(): QuoteListItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is QuoteListItem =>
        item &&
        typeof item.slug === "string" &&
        typeof item.brand_slug === "string" &&
        typeof item.model === "string" &&
        typeof item.qty === "number" &&
        item.qty > 0
    );
  } catch {
    return [];
  }
}

function writeList(items: QuoteListItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}

export function addProductToQuoteList(product: CatalogProduct, qty = 1) {
  const safeQty = Math.max(1, Math.min(999, Math.floor(qty)));
  const current = readList();
  const idx = current.findIndex((i) => i.slug === product.slug);

  if (idx >= 0) {
    current[idx] = {
      ...current[idx],
      qty: Math.min(999, current[idx].qty + safeQty),
    };
  } else {
    current.push({
      slug: product.slug,
      brand_slug: product.brand_slug,
      brand_name: product.brand_name,
      model: product.model || product.sku || product.name || product.slug,
      name: product.name || product.model || product.slug,
      sku: product.sku,
      image_url: product.image_url,
      qty: safeQty,
    });
  }

  writeList(current);
}

export function setQuoteListItemQty(slug: string, qty: number) {
  const current = readList();
  if (qty <= 0) {
    writeList(current.filter((i) => i.slug !== slug));
    return;
  }
  const safeQty = Math.min(999, Math.floor(qty));
  writeList(current.map((i) => (i.slug === slug ? { ...i, qty: safeQty } : i)));
}

export function removeQuoteListItem(slug: string) {
  const current = readList();
  writeList(current.filter((i) => i.slug !== slug));
}

export function clearQuoteList() {
  writeList([]);
}

export function useCatalogQuoteList() {
  const [items, setItems] = useState<QuoteListItem[]>([]);

  useEffect(() => {
    setItems(readList());
    const sync = () => setItems(readList());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const addItem = useCallback((product: CatalogProduct, qty = 1) => {
    addProductToQuoteList(product, qty);
  }, []);

  const updateQty = useCallback((slug: string, qty: number) => {
    setQuoteListItemQty(slug, qty);
  }, []);

  const removeItem = useCallback((slug: string) => {
    removeQuoteListItem(slug);
  }, []);

  const clear = useCallback(() => {
    clearQuoteList();
  }, []);

  const totalUnits = items.reduce((sum, item) => sum + item.qty, 0);

  return {
    items,
    totalModels: items.length,
    totalUnits,
    addItem,
    updateQty,
    removeItem,
    clear,
  };
}
