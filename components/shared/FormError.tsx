"use client";

import { AlertCircleIcon } from "@/components/icons";

interface FormErrorProps {
  message?: string;
  className?: string;
}

export default function FormError({ message, className = "" }: FormErrorProps) {
  if (!message) return null;

  return (
    <div
      className={`flex items-center gap-2 text-sm text-[#EF4444] ${className}`}
      role="alert"
      aria-live="polite"
    >
      <AlertCircleIcon size={16} className="shrink-0" />
      <span>{message}</span>
    </div>
  );
}
