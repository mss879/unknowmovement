/**
 * Form state shapes and their initial values.
 *
 * These live OUTSIDE the "use server" files on purpose: a module marked
 * "use server" may only export async functions. Every export becomes a
 * callable server endpoint, so a plain object export is a build error
 * ("A 'use server' file can only export async functions, found object").
 *
 * Types alone would be fine — they're erased — but the `*_INITIAL`
 * constants are real values, so state and actions have to be separate
 * modules. This file is also imported by Client Components, which is the
 * other reason to keep it free of server code.
 */

export type FieldErrors = Record<string, string>;

/** Actions that report a single message (settings, order status, subscribe). */
export type MessageState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const MESSAGE_INITIAL: MessageState = { status: "idle", message: "" };

/** Actions behind a multi-field form that highlight individual inputs. */
export type FormState = {
  status: "idle" | "error";
  message: string;
  fieldErrors: FieldErrors;
};

export const FORM_INITIAL: FormState = { status: "idle", message: "", fieldErrors: {} };

// ---- Named aliases, so call sites read clearly ----------------------

export type SubscribeState = MessageState;
export const SUBSCRIBE_INITIAL: SubscribeState = MESSAGE_INITIAL;

export type CheckoutState = FormState;
export const CHECKOUT_INITIAL: CheckoutState = FORM_INITIAL;

export type SlipUploadState = MessageState;
export const SLIP_INITIAL: SlipUploadState = MESSAGE_INITIAL;

export type LookupState = { status: "idle" | "error"; message: string };
export const LOOKUP_INITIAL: LookupState = { status: "idle", message: "" };

export type LoginState = { status: "idle" | "error"; message: string };
export const LOGIN_INITIAL: LoginState = { status: "idle", message: "" };

export type ProductFormState = FormState;
export const PRODUCT_FORM_INITIAL: ProductFormState = FORM_INITIAL;

export type CategoryFormState = FormState;
export const CATEGORY_FORM_INITIAL: CategoryFormState = FORM_INITIAL;

export type OrderStatusState = MessageState;
export const ORDER_STATUS_INITIAL: OrderStatusState = MESSAGE_INITIAL;

export type SettingsState = MessageState;
export const SETTINGS_INITIAL: SettingsState = MESSAGE_INITIAL;

export type PaymentSettingsState = MessageState;
export const PAYMENT_SETTINGS_INITIAL: PaymentSettingsState = MESSAGE_INITIAL;
