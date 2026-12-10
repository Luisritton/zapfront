"use client";

import { useSyncExternalStore } from "react";
import { UI_TEXT, type UiLanguage } from "./ui-text";

// Idioma da página. Ordem: ?lang= no link, última escolha, idioma do navegador. Padrão: inglês.
const KEY = "zapfront-lang";
const listeners = new Set<() => void>();
let current: UiLanguage | null = null;

const isLanguage = (v: string | null): v is UiLanguage => v === "en" || v === "pt";

function detect(): UiLanguage {
  const fromLink = new URLSearchParams(window.location.search).get("lang");
  if (isLanguage(fromLink)) return fromLink;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // Navegador com armazenamento bloqueado: segue para o idioma do navegador.
  }
  return window.navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
}

function getSnapshot(): UiLanguage {
  current ??= detect();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function setUiLanguage(language: UiLanguage) {
  current = language;
  try {
    window.localStorage.setItem(KEY, language);
  } catch {
    // Sem armazenamento, a escolha vale só até recarregar.
  }
  listeners.forEach((l) => l());
}

export function useUiLanguage() {
  const language = useSyncExternalStore(subscribe, getSnapshot, () => "en" as const);
  return { language, t: UI_TEXT[language] };
}
