// src/layouts/StandaloneLayout.tsx
import React from "react";

export default function StandaloneLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-white">
      {children}
    </div>
  );
}
