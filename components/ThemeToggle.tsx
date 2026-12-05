"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { useTheme } from "@/hooks";
import { Button } from "./ui/Button";

export function ThemeToggle() {
  const { theme, setTheme, toggleTheme } = useTheme();

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("lucky-pick:theme");
      if (stored === "dark" || stored === "light") {
        setTheme(stored);
        return;
      }
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      setTheme(prefersDark ? "dark" : "light");
    } catch {
      // Ignore storage or matchMedia errors.
    }
  }, [setTheme]);

  const isDark = theme === "dark";
  const actionLabel = isDark ? "Switch to Day theme" : "Switch to Night theme";

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={toggleTheme}
      title={actionLabel}
      aria-label={actionLabel}
      icon={
        <span className="relative flex h-3.5 w-3.5 items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span
                key="moon"
                initial={{ opacity: 0, rotate: -30, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 30, scale: 0.85 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-center"
              >
                <Moon className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              </motion.span>
            ) : (
              <motion.span
                key="sun"
                initial={{ opacity: 0, rotate: 30, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: -30, scale: 0.85 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-center"
              >
                <Sun className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      }
    >
      <span>{isDark ? "Night" : "Day"}</span>
    </Button>
  );
}
