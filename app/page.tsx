"use client";

import { Calendar, CreditCard, MessageCircle, Scissors } from "lucide-react";
import Link from "next/link";

import { FeatureCard } from "@/components/feature-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { useUser } from "@/hooks/use-auth";

export default function LandingPage() {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-2xl font-bold text-primary">GlamBook</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {user ? (
              <Link href={user.role === "admin" ? "/admin" : "/dashboard"}>
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <div className="flex gap-2">
                <Link href="/login">
                  <Button variant="outline">Login</Button>
                </Link>
                <Link href="/register">
                  <Button>Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="mb-6 text-5xl font-bold tracking-tight">
          Book Your Beauty Experience
        </h2>
        <p className="mx-auto mb-8 max-w-2xl text-xl text-muted-foreground">
          Schedule appointments, explore our services, and transform your look
          with just a few clicks.
        </p>
        <Link href="/register">
          <Button size="lg" className="text-lg px-8">
            Book Now
          </Button>
        </Link>
      </section>

      <section className="container mx-auto px-4 py-16">
        <h3 className="mb-12 text-center text-3xl font-bold">Why Choose Us</h3>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<Scissors className="size-8" />}
            title="Quality Services"
            description="Professional stylists with years of experience"
          />
          <FeatureCard
            icon={<Calendar className="size-8" />}
            title="Easy Booking"
            description="Book appointments online 24/7"
          />
          <FeatureCard
            icon={<CreditCard className="size-8" />}
            title="Secure Payments"
            description="Safe and convenient payment options"
          />
          <FeatureCard
            icon={<MessageCircle className="size-8" />}
            title="Direct Chat"
            description="Chat with our team anytime"
          />
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© {new Date().getFullYear()} GlamBook. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
