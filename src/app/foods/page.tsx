/**
 * Foods Page Route
 * 
 * Standalone route for the Foods functionality.
 * This allows direct access to /foods URL for testing and bookmarking.
 * 
 * NOTE: No duplicate AppProvider — the main layout already provides it.
 * Adding another AppProvider here would cause double API calls and
 * disconnected state from the rest of the app.
 */

"use client";

import { FoodsPage } from "@/components/fitness/foods-page";

export default function FoodsRoute() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <FoodsPage />
      </div>
    </div>
  );
}