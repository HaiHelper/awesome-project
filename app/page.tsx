"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to dashboard on initial load
    router.replace('/dashboard');
  }, [router]);
  
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Redirecting to Dashboard...
        </h1>
        <p className="text-muted-foreground mt-2">
          Loading your NDIS budget overview
        </p>
      </div>
    </div>
  );
}