import { type ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  heading: string;
  description: string;
  children?: ReactNode;
}

export default function EmptyState({ icon, heading, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="text-[#9CA3AF] mb-4 [&>svg]:size-12">{icon}</div>
      <h3 className="text-lg font-semibold text-[#111827] mb-2">{heading}</h3>
      <p className="text-sm text-[#6B7280] mb-6 max-w-md">{description}</p>
      {children && <div className="flex flex-col sm:flex-row gap-3">{children}</div>}
    </div>
  );
}
