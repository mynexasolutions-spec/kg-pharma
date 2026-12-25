import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Forgot Password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return <AuthPage title="Forgot your password?" intro="Enter your email and we will send you a link to choose a new one."><ForgotPasswordForm /></AuthPage>;
}
