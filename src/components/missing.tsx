import { EmptyState } from "./cart-parts";
import { PageBody, PageHeader } from "./page-header";

export const Missing = () => (
  <>
    <PageHeader title="Page Not Found" />
    <PageBody><EmptyState title="We can't find that page" text="It may have moved, or the link may be wrong. Our products are still right here." /></PageBody>
  </>
);
