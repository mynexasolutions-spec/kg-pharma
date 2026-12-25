import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Sign In", robots: { index: false } };

export default function LoginPage() {
  return <AuthPage title="Welcome back" intro="Sign in to see your orders and saved details."><AuthForm mode="login" /></AuthPage>;
}
