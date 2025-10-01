import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apartmentComplex: text("apartment_complex").notNull(),
  tower: text("tower").notNull(),
  flatNumber: text("flat_number").notNull(),
  printingType: text("printing_type").notNull(),
  pricePerPage: integer("price_per_page").notNull(),
  files: jsonb("files").notNull().$type<Array<{ name: string; size: number; path: string }>>(),
  quantity: integer("quantity").notNull().default(1),
  phoneNumber: text("phone_number").notNull(),
  paymentMethod: text("payment_method").notNull(),
  specialInstructions: text("special_instructions"),
  totalPrice: integer("total_price").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;
