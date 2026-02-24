"use client";

import { Button } from "@mantine/core";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { login } from "./actions";

function LoginForm() {
  const searchParams = useSearchParams();
  const message = searchParams?.get("message");
  const [loading, setLoading] = useState(false);

  return (
    <>
      {message && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{message}</p>
        </div>
      )}

      <form
        action={async (formData) => {
          setLoading(true);
          await login(formData);
          // If login fails, it redirects with a message, so setLoading(false) won't run.
          // If it succeeds, it redirects away. Either way loading resets on page change.
        }}
        className="space-y-5"
      >
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground/80 pl-1" htmlFor="email">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" />
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="w-full bg-background/50 border border-border/50 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-rose-500/50 transition-all placeholder:text-foreground/30"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground/80 pl-1" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" />
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full bg-background/50 border border-border/50 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-rose-500/50 transition-all placeholder:text-foreground/30"
            />
          </div>
        </div>

        <Button
          type="submit"
          radius="xl"
          size="lg"
          fullWidth
          loading={loading}
          className="!bg-rose-600 hover:!bg-rose-700 !text-white mt-6 transition-all shadow-lg shadow-rose-500/20 group"
          rightSection={<ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />}
        >
          Sign In
        </Button>
      </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-600/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md p-8 glass-panel rounded-[2rem] shadow-2xl relative z-10 m-4"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
            Welcome Back 💕
          </h1>
          <p className="text-sm text-foreground/70">
            Sign in to see our date plans together
          </p>
        </div>

        <Suspense>
          <LoginForm />
        </Suspense>
      </motion.div>
    </div>
  );
}
