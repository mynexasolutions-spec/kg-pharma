import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Create Account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthPage
      title="Create your account"
      intro="Register your pharmacy or shop details in under a minute."
      wide
      showPhoto={false}
      decorativeCorners
    >
      <AuthForm mode="register" />
    </AuthPage>
  );
}
