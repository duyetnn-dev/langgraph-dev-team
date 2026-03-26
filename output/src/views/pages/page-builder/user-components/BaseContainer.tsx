import type { ReactNode } from "react";

interface BaseContainerProps {
  className?: string;
  children: ReactNode;
}

export default function BaseContainer({
  className = "",
  children
}: BaseContainerProps) {
  return (
    <div className={className ? `${className} container` : "container"}>
      {children}
    </div>
  );
}
