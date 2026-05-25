import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  uniqueIndex,
  jsonb,
  pgEnum,
  boolean,
  date,
} from "drizzle-orm/pg-core";

export * from "./auth-schema";

// User data comes from Better Auth (user table). We reference user.id as text in wishlist/journal.

export const eventStatusEnum = pgEnum("event_status", [
  "draft",
  "published",
  "archived",
]);

export const dietaryOptionEnum = pgEnum("dietary_option", [
  "gluten-free",
  "dairy-free",
  "vegan",
]);

export const vendorUrlTypeEnum = pgEnum("vendor_url_type", [
  "website",
  "facebook",
  "instagram",
  "tiktok",
  "twitter",
  "youtube",
]);

export const events = pgTable("events", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  aboutHtml: text("about_html"),
  startsOn: date("starts_on", { mode: "string" }),
  endsOn: date("ends_on", { mode: "string" }),
  status: eventStatusEnum("status").default("published").notNull(),
  websiteUrl: text("website_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vendors = pgTable("vendors", {
  id: text("id").primaryKey(),
  eventId: text("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description"),
  dietaryOptions: dietaryOptionEnum("dietary_options").array(),
  openLate: boolean("open_late").default(false).notNull(),
  takeoutOnly: boolean("takeout_only").default(false).notNull(),
  limitedSeating: boolean("limited_seating").default(false).notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
},
(table) => [uniqueIndex("vendors_event_slug").on(table.eventId, table.slug)]
);

export const vendorsRelations = relations(vendors, ({ one, many }) => ({
  event: one(events, {
    fields: [vendors.eventId],
    references: [events.id],
  }),
  vendorUrls: many(vendorUrls),
  vendorLocations: many(vendorLocations),
  drinks: many(drinks),
}));

export const vendorUrls = pgTable("vendor_urls", {
  id: text("id").primaryKey(),
  vendorId: text("vendor_id")
    .notNull()
    .references(() => vendors.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  type: vendorUrlTypeEnum("type"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vendorLocations = pgTable("vendor_locations", {
  id: text("id").primaryKey(),
  vendorId: text("vendor_id")
    .notNull()
    .references(() => vendors.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  address: text("address"),
  neighbourhood: text("neighbourhood"),
  hours: text("hours"),
  phoneNumber: text("phone_number"),
  email: text("email"),
  googleMapsLink: text("google_maps_link"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vendorLocationsRelations = relations(vendorLocations, ({ one }) => ({
	vendor: one(vendors, {
		fields: [vendorLocations.vendorId],
		references: [vendors.id],
	}),
}));

export const drinks = pgTable("drinks", {
  id: text("id").primaryKey(),
  eventId: text("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  vendorId: text("vendor_id")
    .notNull()
    .references(() => vendors.id, { onDelete: "cascade" }),
  externalId: text("external_id"),
  name: text("name").notNull(),
  flavourNotes: text("flavour_notes"),
  description: text("description"),
  slug: text("slug").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  availableStart: date("available_start", { mode: "string" }),
  availableEnd: date("available_end", { mode: "string" }),
  dietaryOptions: dietaryOptionEnum("dietary_options").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const drinksRelations = relations(drinks, ({ one }) => ({
  event: one(events, {
    fields: [drinks.eventId],
    references: [events.id],
  }),
  vendor: one(vendors, {
    fields: [drinks.vendorId],
    references: [vendors.id],
  }),
}));

export const eventsRelations = relations(events, ({ many }) => ({
  vendors: many(vendors),
  drinks: many(drinks),
}));

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    drinkId: text("drink_id")
      .notNull()
      .references(() => drinks.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("wishlist_user_drink").on(table.userId, table.drinkId),
  ]
);

export const journalEntries = pgTable(
  "journal_entries",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    drinkId: text("drink_id")
      .notNull()
      .references(() => drinks.id, { onDelete: "cascade" }),
    journaledAt: timestamp("journaled_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("journal_user_drink").on(table.userId, table.drinkId),
  ]
);
