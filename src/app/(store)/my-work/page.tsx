import type { Metadata } from "next";
import { MyWorkView } from "@/components/my-work-view";
import { PageBody, PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "My Work",
  description: "Submit your name and mobile number for approval and retail medicine courier dispatch.",
};

export default function MyWorkPage() {
  return (
    <>
      <PageHeader
        title="My Work"
        intro="Submit your name and mobile number for approval so we can assign our courier partner and send your retail medicines."
        trail={[{ name: "My Work", href: "/my-work" }]}
      />
      <PageBody>
        <MyWorkView />
      </PageBody>
    </>
  );
}
