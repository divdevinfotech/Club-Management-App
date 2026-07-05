import { z } from "zod";

export const signupSchema = z.object({
  businessName: z
    .string()
    .min(2, "Business name must be at least 2 characters")
    .max(80, "Business name is too long"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .optional()
    .or(z.literal("")),
});

export const phoneOtpSchema = z.object({
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number with country code"),
  code: z.string().regex(/^[0-9]{6}$/, "Enter the 6-digit code").optional(),
});

export const staffInviteSchema = z.object({
  contact: z
    .string()
    .min(3, "Enter an email or phone number"),
  name: z.string().min(2, "Enter the staff member's name").max(80),
});

export const onboardingSchema = z.object({
  businessName: z
    .string()
    .min(2, "Business name must be at least 2 characters")
    .max(80),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type PhoneOtpInput = z.infer<typeof phoneOtpSchema>;
export type StaffInviteInput = z.infer<typeof staffInviteSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
