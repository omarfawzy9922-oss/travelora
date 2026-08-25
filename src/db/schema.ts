import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ─────────────────────────  USERS  ───────────────────────── */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  password: text("password").notNull(), // bcrypt hash — never plain text
  role: text("role").notNull().default("user"), // user | admin
  avatar: text("avatar"),
  country: text("country"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ───────────────────────  DESTINATIONS  ──────────────────── */
export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(),
  description: text("description").notNull().default(""),
  image: text("image").notNull().default(""),
  rating: numeric("rating", { precision: 2, scale: 1 }).default("4.8"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ──────────────────────────  TOURS  ──────────────────────── */
export type ItineraryDay = { day: number; title: string; description: string };

export const tours = pgTable("tours", {
  id: serial("id").primaryKey(),
  destinationId: integer("destination_id")
    .references(() => destinations.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  price: integer("price").notNull().default(0), // USD per person
  durationDays: integer("duration_days").notNull().default(5),
  category: text("category").notNull().default("adventure"), // adventure | family | honeymoon | luxury | budget
  image: text("image").notNull().default(""),
  gallery: jsonb("gallery").$type<string[]>().default([]),
  availableSeats: integer("available_seats").notNull().default(20),
  rating: numeric("rating", { precision: 2, scale: 1 }).default("4.8"),
  reviewsCount: integer("reviews_count").notNull().default(0),
  hotel: text("hotel").default(""),
  transportation: text("transportation").default(""),
  guide: text("guide").default(""),
  includes: jsonb("includes").$type<string[]>().default([]),
  notIncluded: jsonb("not_included").$type<string[]>().default([]),
  itinerary: jsonb("itinerary").$type<ItineraryDay[]>().default([]),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ─────────────────────────  BOOKINGS  ────────────────────── */
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  bookingNumber: text("booking_number").notNull().unique(),
  userId: integer("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  tourId: integer("tour_id")
    .references(() => tours.id, { onDelete: "cascade" })
    .notNull(),
  travelDate: timestamp("travel_date").notNull(),
  people: integer("people").notNull().default(1),
  totalPrice: integer("total_price").notNull().default(0),
  status: text("status").notNull().default("pending"), // pending | confirmed | cancelled | completed
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").default(""),
  country: text("country").default(""),
  specialRequests: text("special_requests").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ─────────────────────────  REVIEWS  ─────────────────────── */
export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    tourId: integer("tour_id")
      .references(() => tours.id, { onDelete: "cascade" })
      .notNull(),
    rating: integer("rating").notNull().default(5),
    comment: text("comment").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("reviews_user_tour_unique").on(t.userId, t.tourId)]
);

/* ────────────────────────  FAVORITES  ────────────────────── */
export const favorites = pgTable(
  "favorites",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    tourId: integer("tour_id")
      .references(() => tours.id, { onDelete: "cascade" })
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("favorites_user_tour_unique").on(t.userId, t.tourId)]
);

/* ───────────────────────  NEWSLETTER  ────────────────────── */
export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ──────────────────────  CONTACT MSGS  ───────────────────── */
export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").default(""),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
