"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "ecologits-get-started-hidden";
const CHANGE_EVENT = "ecologits-get-started";

const STEPS = [
  { title: "Enter your AI usage", body: "text task, model and location" },
  { title: "See the estimated impact", body: "with everyday equivalents" },
  { title: "Try other modes", body: "Company, or Expert soon" },
];

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function readHidden(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function setHidden(hidden: boolean) {
  try {
    if (hidden) {
      localStorage.setItem(STORAGE_KEY, "1");
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage unavailable: the strip simply stays visible.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function GetStarted() {
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false);

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        className="mt-3 text-xs font-medium text-muted-foreground underline hover:text-ink"
      >
        Show how it works
      </button>
    );
  }

  return (
    <section
      aria-label="Get started with EcoLogits Calculator"
      className="mt-3 flex flex-wrap items-start gap-x-7 gap-y-2"
    >
      <ol className="flex flex-wrap gap-x-7 gap-y-2 text-[0.8125rem] text-muted-foreground">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink text-[0.6875rem] font-bold text-ink"
            >
              {index + 1}
            </span>
            <span>
              <b className="font-semibold text-ink">{step.title}</b> · {step.body}
            </span>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => setHidden(true)}
        className="ml-auto text-xs font-medium text-muted-foreground underline hover:text-ink"
      >
        Hide
      </button>
    </section>
  );
}
