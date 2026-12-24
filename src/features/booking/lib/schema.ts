import { z } from "zod";
import { contact } from "@/content/contact";
import { isCandidateSlot, isMonth } from "./slots";

const { errors } = contact.booking;

/** Characters allowed in a WhatsApp number: digits, spaces, "+" and "-". */
const WHATSAPP_PATTERN = /^[\d\s+-]{8,20}$/;

/**
 * Anything that looks like a link: "http://", "https://", "www." or a word.tld/... address
 * (like "tienda.com/oferta" or "bit.ly/x"). Spam usually carries links; people don't need
 * them here (they can share them in the talk).
 */
const LINK_PATTERN = /https?:\/\/|www\.|\b[a-z0-9-]+\.[a-z]{2,}\/\S*/i;

/** Turns control characters (including newlines and tabs) into spaces. */
function withoutControls(value: string): string {
  return Array.from(value, (char) => {
    const code = char.charCodeAt(0);
    return code < 0x20 || (code >= 0x7f && code <= 0x9f) ? " " : char;
  }).join("");
}

/** Whether a text carries a link (see `LINK_PATTERN`). */
export function hasLink(value: string): boolean {
  return LINK_PATTERN.test(value);
}

/**
 * A booking request. The same schema checks the form in the browser and the request on the
 * server. `website` is the anti-spam trap: people never see it, so it must stay empty.
 */
export const bookingRequestSchema = z.object({
  start: z.string().refine((value) => isCandidateSlot(value, new Date()), errors.slot),
  name: z
    .string()
    // A name is one line: control characters and newlines become a space.
    .transform((value) => withoutControls(value).replace(/\s+/g, " ").trim())
    .pipe(
      z
        .string()
        .min(1, { message: errors.nameEmpty, abort: true })
        .min(2, errors.nameShort)
        .max(80, errors.nameLong)
        .refine((value) => !value.includes("@") && !hasLink(value), errors.nameLink),
    ),
  whatsapp: z
    .string()
    .trim()
    .min(1, { message: errors.whatsappEmpty, abort: true })
    .regex(WHATSAPP_PATTERN, errors.whatsapp),
  email: z
    .string()
    .trim()
    .min(1, { message: errors.emailEmpty, abort: true })
    .refine((value) => value.includes("@"), { message: errors.emailAt, abort: true })
    .pipe(z.email(errors.email).max(254, errors.email)),
  idea: z
    .string()
    .trim()
    .max(500, errors.ideaLong)
    .refine((value) => !hasLink(value), errors.ideaLink)
    .optional(),
  website: z.literal("").optional(),
});

/** The Cloudflare Turnstile token the browser gets once it passes the robot check. */
export const turnstileTokenSchema = z.string().min(1).max(2048);

/**
 * What the booking API receives: the form plus the Turnstile token. The token is not part of the
 * form people fill, so the browser checks the form with `bookingRequestSchema` alone.
 */
export const bookingApiSchema = bookingRequestSchema.extend({
  turnstileToken: turnstileTokenSchema,
});

export type BookingRequest = z.infer<typeof bookingRequestSchema>;
export type BookingField = Exclude<keyof BookingRequest, "website">;

/** The month the calendar asks for, as "YYYY-MM". */
export const monthQuerySchema = z.string().refine(isMonth);

/** The first error message of each field, to show next to it. */
export function fieldErrors(error: z.ZodError): Partial<Record<BookingField, string>> {
  const result: Partial<Record<BookingField, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      (field === "start" ||
        field === "name" ||
        field === "whatsapp" ||
        field === "email" ||
        field === "idea") &&
      !result[field]
    ) {
      result[field] = issue.message;
    }
  }
  return result;
}
