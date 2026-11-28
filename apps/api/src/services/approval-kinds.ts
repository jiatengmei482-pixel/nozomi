/**
 * 现在登记了的全部双人复核类别（ADR 0023）。以后新增一类（结算条款、退款……）就加到这里。
 */
import { type ApprovalKinds, approvalKinds } from "./approvals.ts";
import { CHANNEL_APPROVAL_KINDS } from "./channels.ts";
import { FX_APPROVAL_KINDS } from "./fx-locks.ts";
import { CANCELLATION_POLICY_APPROVAL_KINDS } from "./cancellation-policy.ts";
import { CANCELLATION_APPROVAL_KINDS } from "./cancellations.ts";
import { PROXY_FULFILMENT_APPROVAL_KINDS } from "./proxy-fulfilment.ts";
import { RESCUE_APPROVAL_KINDS } from "./rescues.ts";
import { TENANT_APPROVAL_KINDS } from "./tenant-onboarding.ts";
import { TENANT_PROFILE_APPROVAL_KINDS } from "./tenant-profile.ts";
import { COMPENSATION_TABLE_UPDATE } from "./compensation-table.ts";
import { TICKET_APPROVAL_KINDS } from "./tickets.ts";

import { PLATFORM_ROLE_APPROVAL_KINDS } from "./platform-roles.ts";
import { STAFF_APPROVAL_KINDS } from "./platform-staff.ts";
import { TENANT_MFA_APPROVAL_KINDS } from "./tenant-mfa.ts";
import { BILLING_APPROVAL_KINDS } from "./billing.ts";
import { BANK_FILE_APPROVAL_KINDS } from "./bank-files.ts";
import { PAYOUT_ACCOUNT_APPROVAL_KINDS } from "./payout-accounts.ts";
import { VIEW_LINK_APPROVAL_KINDS } from "./view-link-resend.ts";
import { PASSENGER_EMAIL_APPROVAL_KINDS } from "./passenger-email-review.ts";

export const APPROVAL_KINDS: ApprovalKinds = approvalKinds([
  ...CHANNEL_APPROVAL_KINDS,
  ...FX_APPROVAL_KINDS,
  ...TENANT_APPROVAL_KINDS,
  ...TENANT_PROFILE_APPROVAL_KINDS,
  ...CANCELLATION_POLICY_APPROVAL_KINDS,
  ...CANCELLATION_APPROVAL_KINDS,
  ...PROXY_FULFILMENT_APPROVAL_KINDS,
  ...RESCUE_APPROVAL_KINDS,
  ...PLATFORM_ROLE_APPROVAL_KINDS,
  ...STAFF_APPROVAL_KINDS,
  ...TENANT_MFA_APPROVAL_KINDS,
  COMPENSATION_TABLE_UPDATE,
  ...TICKET_APPROVAL_KINDS,
  ...BILLING_APPROVAL_KINDS,
  ...PAYOUT_ACCOUNT_APPROVAL_KINDS,
  ...BANK_FILE_APPROVAL_KINDS,
  ...VIEW_LINK_APPROVAL_KINDS,
  ...PASSENGER_EMAIL_APPROVAL_KINDS,
]);
