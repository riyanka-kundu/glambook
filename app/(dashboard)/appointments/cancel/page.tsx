"use client";

import { XCircle } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";

function CancelContent() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-4 text-center">
      <div className="mb-6 rounded-full bg-red-100 p-6 dark:bg-red-900/20">
        <XCircle className="size-16 text-red-600 dark:text-red-500" />
      </div>

      <h1 className="mb-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
        Payment Cancelled
      </h1>

      <p className="mb-8 max-w-md text-muted-foreground">
        Your payment process was cancelled or failed. No charges were made to
        your account.
      </p>

      <div className="flex gap-4">
        <Link href="/dashboard">
          <Button variant="outline">Return to Dashboard</Button>
        </Link>
        <Link href="/appointments/book">
          <Button>Try Booking Again</Button>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CancelContent />
    </Suspense>
  );
}
