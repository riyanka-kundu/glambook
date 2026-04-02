"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-4 text-center">
      <div className="mb-6 rounded-full bg-green-100 p-6 dark:bg-green-900/20">
        <CheckCircle2 className="size-16 text-green-600 dark:text-green-500" />
      </div>

      <h1 className="mb-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
        Payment Successful!
      </h1>

      <p className="mb-8 max-w-md text-muted-foreground">
        Your appointment has been successfully booked and confirmed. We&apos;ve
        sent a receipt to your email.
      </p>

      {sessionId && (
        <p className="mb-8 text-xs text-muted-foreground">
          Transaction ID: {sessionId.slice(0, 10)}...
        </p>
      )}

      <div className="flex gap-4">
        <Link href="/dashboard">
          <Button variant="outline">Return to Dashboard</Button>
        </Link>
        <Link href="/dashboard/appointments">
          <Button>View My Appointments</Button>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
