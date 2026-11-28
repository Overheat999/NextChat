import React, { useId } from "react";
import { getLang } from "../locales";

/** 4-color Gemini sparkle icon matching the native app greeting. */
export function GeminiSparkleIcon(props: { size?: number }) {
  const size = props.size ?? 38;
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="4"
          y1="28"
          x2="28"
          y2="4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1C7DFF" />
          <stop offset="35%" stopColor="#4F8DFF" />
          <stop offset="65%" stopColor="#34A853" />
          <stop offset="85%" stopColor="#FBBC04" />
          <stop offset="100%" stopColor="#EA4335" />
        </linearGradient>
      </defs>
      <path
        d="M16 2C16.55 10.1 21.9 15.45 30 16C21.9 16.55 16.55 21.9 16 30C15.45 21.9 10.1 16.55 2 16C10.1 15.45 15.45 10.1 16 2Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

/** Minimal two-line hamburger icon for the mobile drawer button. */
export function GeminiMenuIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="5" y1="9.5" x2="19" y2="9.5" />
      <line x1="5" y1="14.5" x2="19" y2="14.5" />
    </svg>
  );
}

/** Minimal dashed compose/new-chat icon. */
export function NewChatComposeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" strokeDasharray="2.5 2.5" />
      <path d="M10 14.5L15 9.5M13.2 8.8L15.7 11.3" />
    </svg>
  );
}

export function MoreDotsIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="6" cy="12" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="18" cy="12" r="1.7" />
    </svg>
  );
}

export function ChevronDownIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export function SendArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="6 11 12 5 18 11" />
    </svg>
  );
}

export function getGeminiWelcomeGreeting(): string {
  const lang = getLang();
  if (lang === "cn") return "想了解什么，尽管问吧！";
  if (lang === "tw") return "想了解什麼，儘管問吧！";
  return "What would you like to explore?";
}
