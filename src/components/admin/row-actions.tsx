"use client";

import { clearSampleRatings, deleteCustomer, setAdmin, setConsumerApproval, setMessage, setOrderPaid, setOrderStatus, setReview } from "@/lib/actions/admin";
import { orderStatuses, statusLabels, type OrderStatus } from "@/lib/types";
import { button } from "@/lib/ui";
import { ActionButton } from "./action-button";

const small = `${button.outline} h-9 border-pine/25 bg-white px-3.5 text-xs sm:text-sm`;
const danger = "h-9 rounded-full px-3.5 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea] sm:text-sm";

export function OrderActions({ id, status, paid }: { id: string; status: OrderStatus; paid: boolean }) {
  const steps = orderStatuses.filter((s) => s !== "cancelled");
  const next = steps[steps.indexOf(status as (typeof steps)[number]) + 1];
  if (status === "cancelled") {
    return (
      <p className="text-sm text-pine/80">
        This order is cancelled and its items are back in stock.{paid && " It was paid, so remember the refund."}
      </p>
    );
  }
  return (
    <div className="grid gap-3">
      {next && (
        <ActionButton action={() => setOrderStatus(id, next)} className={`${button.primary} h-11 w-full shadow-xs`}>
          Mark as {statusLabels[next]}
        </ActionButton>
      )}
      <div className="flex flex-wrap gap-2">
        {steps
          .filter((s) => s !== status && s !== next)
          .map((s) => (
            <ActionButton key={s} action={() => setOrderStatus(id, s)} className={small}>
              {statusLabels[s]}
            </ActionButton>
          ))}
        <ActionButton action={() => setOrderPaid(id, !paid)} className={small}>
          {paid ? "Mark as Unpaid" : "Mark as Paid"}
        </ActionButton>
      </div>
      <ActionButton
        action={() => setOrderStatus(id, "cancelled")}
        confirm="Cancel this order? The items go back in stock, and it cannot be reopened."
        className={`${danger} w-fit`}
      >
        Cancel Order
      </ActionButton>
    </div>
  );
}

export const RoleButton = ({ id, name, admin }: { id: string; name: string; admin: boolean }) => (
  <ActionButton
    action={() => setAdmin(id, !admin)}
    confirm={admin ? `Remove admin access from ${name}?` : `Make ${name} an admin? They will be able to change everything in the store.`}
    className={small}
  >
    {admin ? "Remove Admin" : "Make Admin"}
  </ActionButton>
);

export const ConsumerApproveButton = ({ id, name, approved }: { id: string; name: string; approved: boolean }) => (
  <ActionButton
    action={() => setConsumerApproval(id, !approved)}
    confirm={approved ? `Revoke ordering approval for ${name}?` : `Approve consumer ${name} to place prepaid orders?`}
    className={approved ? small : `${button.primary} h-9 px-4 text-xs sm:text-sm`}
  >
    {approved ? "Revoke Approval" : "Approve Consumer"}
  </ActionButton>
);

export const DeleteCustomerButton = ({ id, name, onDeleted }: { id: string; name: string; onDeleted?: () => void }) => (
  <ActionButton
    action={() => deleteCustomer(id)}
    confirm={`Delete customer "${name}"? Their account will be removed permanently (past orders will still be kept under Orders).`}
    onDone={onDeleted}
    className="inline-flex h-9 items-center justify-center rounded-full border border-[#8c1d13]/25 bg-[#fdecea]/60 px-3.5 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea] sm:text-sm"
  >
    Delete
  </ActionButton>
);

export const ReviewActions = ({ id, approved }: { id: string; approved: boolean }) => (
  <div className="flex shrink-0 gap-2">
    <ActionButton action={() => setReview(id, approved ? "hide" : "approve")} className={approved ? small : `${button.primary} h-9 px-4 text-xs sm:text-sm`}>
      {approved ? "Hide" : "Publish"}
    </ActionButton>
    <ActionButton action={() => setReview(id, "delete")} confirm="Delete this review?" className={danger}>
      Delete
    </ActionButton>
  </div>
);

export const ClearRatings = ({ count }: { count: number }) => (
  <ActionButton action={clearSampleRatings} confirm={`Remove the sample star ratings from ${count} products?`} className={`${small} h-10`}>
    Remove Sample Ratings ({count})
  </ActionButton>
);

export const MessageActions = ({ id, handled }: { id: string; handled: boolean }) => (
  <div className="flex shrink-0 gap-2">
    <ActionButton action={() => setMessage(id, handled ? "reopen" : "done")} className={handled ? small : `${button.primary} h-9 px-4 text-xs sm:text-sm`}>
      {handled ? "Move to New" : "Mark as Done"}
    </ActionButton>
    <ActionButton action={() => setMessage(id, "delete")} confirm="Delete this message?" className={danger}>
      Delete
    </ActionButton>
  </div>
);
