import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Create Account", robots: { index: false } };

export default function RegisterPage() {
  return <AuthPage title="Create your account" intro="It takes less than a minute."><AuthForm mode="register" /></AuthPage>;
}
