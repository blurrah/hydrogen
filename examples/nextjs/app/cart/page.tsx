import type { Metadata } from "next";
import { Suspense } from "react";

import { CartContent } from "@/components/Cart";

export const metadata: Metadata = {
  title: "Cart — Mock.shop",
};

export default function CartPage() {
  return (
    <Suspense fallback={<CartPageSkeleton />}>
      <CartContent />
    </Suspense>
  );
}

function CartPageSkeleton() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16" aria-busy="true" aria-label="Loading cart">
      <div className="h-10 w-28 animate-pulse rounded bg-neutral-200" />
      <div className="mt-8 animate-pulse space-y-6">
        {[1, 2].map((item) => (
          <div key={item} className="flex items-center gap-6">
            <div className="h-24 w-24 rounded-lg bg-neutral-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-neutral-200" />
              <div className="h-3 w-20 rounded bg-neutral-200" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
