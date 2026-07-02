import { z } from "zod";

export const organizationProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  legalName: z.string().trim().max(120).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  addressLine1: z.string().trim().max(160).optional().or(z.literal("")),
  addressLine2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  ice: z.string().trim().max(40).optional().or(z.literal("")),
  rc: z.string().trim().max(40).optional().or(z.literal("")),
  rcCity: z.string().trim().max(80).optional().or(z.literal("")),
  ifiscal: z.string().trim().max(40).optional().or(z.literal("")),
  patente: z.string().trim().max(40).optional().or(z.literal("")),
  cnss: z.string().trim().max(40).optional().or(z.literal("")),
  defaultCurrency: z.string().trim().length(3),
});

export const addMemberSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
  role: z.enum(["STAFF", "ADMIN"]),
});
