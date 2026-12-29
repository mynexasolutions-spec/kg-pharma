import type { Metadata } from "next";
import { MyWorkView } from "@/components/my-work-view";
import { PageBody, PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "MY WORK · Consumer Portal",
  description: "Direct consumer registration portal. Submit your Name, Address & Contact No. for admin approval to place prepaid orders.",
};

export default function MyWorkPage() {
  return (
    <>
      <PageHeader
        title="MY WORK"
        intro="Direct Consumer Portal — register with your Name, Address & Contact No. Once approved by admin, you can place Prepaid orders (No COD)."
        trail={[{ name: "MY WORK", href: "/my-work" }]}
      />
      <PageBody>
        <MyWorkView />
      </PageBody>
    </>
  );
}
