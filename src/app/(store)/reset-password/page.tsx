import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Choose a New Password", robots: { index: false } };

export default function ResetPasswordPage() {
  return <AuthPage title="Choose a new password" intro="Use one you have not used before."><ResetPasswordForm /></AuthPage>;
}
