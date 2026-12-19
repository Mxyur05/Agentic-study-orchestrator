"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Moon, RotateCcw, Sparkles, Sun, UserCheck } from "lucide-react";
import { OrchestratorLogo } from "./OrchestratorLogo";

type PersonaSummary = {
  id: string;
  name: string;
  tag: string;
  semester: number;
  university: string;
};

export function PersonaHeader(props: {
  personas: PersonaSummary[];
  activeId: string;
  onSelectPersona: (id: string) => void;
  simulateFallback: boolean;
  onToggleFallback: () => void;
  onResetDemo: () => void;
}) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("orchestrator-mac-theme");
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const applyTheme = (next: "light" | "dark") => {
    setTheme(next);
    window.localStorage.setItem("orchestrator-mac-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  return (
    <header className="mac-toolbar sticky top-0 z-30 px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: macOS Traffic Lights + App Identity */}
        <div className="flex items-center gap-3.5">
          <div className="hidden sm:flex items-center gap-1.5 pr-1" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-black/10" />
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-black/10" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-black/10" />
          </div>

          <OrchestratorLogo size={38} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight" style={{ color: "var(--mac-text)" }}>
                Agentic <span style={{ color: "var(--mac-accent)" }}>• Study Orchestrator</span>
              </h1>
              <span
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--mac-accent-soft)",
                  color: "var(--mac-accent)",
                  border: "1px solid var(--mac-border)"
                }}
              >
                <Sparkles className="w-3 h-3" /> Notes • QBank • Tutor • Policy
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--mac-muted)" }}>
              Agentic Academic Workspace • Zod-Validated Telemetry &amp; Action Cards
            </p>
          </div>
        </div>

        {/* Right: macOS Segmented Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 1-Click Persona Segmented Control */}
          <div className="mac-inset flex items-center gap-1 p-1 rounded-xl">
            <span
              className="px-2 text-[11px] font-semibold hidden sm:inline-flex items-center gap-1"
              style={{ color: "var(--mac-muted)" }}
            >
              <UserCheck className="w-3.5 h-3.5" style={{ color: "var(--mac-accent)" }} /> Persona:
            </span>
            {props.personas.map((p) => {
              const active = p.id === props.activeId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => props.onSelectPersona(p.id)}
                  className="px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--mac-accent)",
                          color: "#FFFFFF",
                          boxShadow: "0 1px 4px rgba(0,0,0,0.18)"
                        }
                      : { color: "var(--mac-text)" }
                  }
                >
                  {p.name.split(" ")[0]}
                </button>
              );
            })}
          </div>

          {/* macOS Light / Dark Mode Switcher */}
          <div className="mac-inset flex items-center p-1 rounded-xl" role="group" aria-label="Theme switcher">
            <button
              type="button"
              onClick={() => applyTheme("light")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
              style={
                theme === "light"
                  ? {
                      backgroundColor: "var(--mac-card)",
                      color: "var(--mac-text)",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.12)"
                    }
                  : { color: "var(--mac-muted)" }
              }
              title="macOS Light Mode"
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden md:inline">Light</span>
            </button>
            <button
              type="button"
              onClick={() => applyTheme("dark")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
              style={
                theme === "dark"
                  ? {
                      backgroundColor: "var(--mac-card)",
                      color: "var(--mac-text)",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.35)"
                    }
                  : { color: "var(--mac-muted)" }
              }
              title="macOS Dark Mode"
            >
              <Moon className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden md:inline">Dark</span>
            </button>
          </div>

          {/* Simulate Fallback Toggle */}
          <button
            type="button"
            onClick={props.onToggleFallback}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
            style={
              props.simulateFallback
                ? {
                    backgroundColor: "var(--mac-red-soft)",
                    color: "var(--mac-red)",
                    border: "1px solid var(--mac-red)"
                  }
                : {
                    backgroundColor: "var(--mac-inset)",
                    color: "var(--mac-text)",
                    border: "1px solid var(--mac-border)"
                  }
            }
            title="Force primary LLM timeout to test automatic fallback & Trace Drawer badge"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{props.simulateFallback ? "Fallback: ON" : "Simulate Fallback"}</span>
          </button>

          {/* Reset Button */}
          <button
            type="button"
            onClick={props.onResetDemo}
            className="mac-inset inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:opacity-85"
            style={{ color: "var(--mac-text)" }}
            title="Reset seeded persona progress and study plan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}