import { pgTable, uuid, varchar, timestamp, boolean, text, pgEnum, integer } from 'drizzle-orm/pg-core';

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'user', 'publisher']);
export const planTypeEnum = pgEnum('plan_type', ['free', 'basic', 'premium']);
export const alertTypeEnum = pgEnum('alert_type', ['info', 'buy', 'sell']);
export const alertStatusEnum = pgEnum('alert_status', ['active', 'archived']);
export const userStatusEnum = pgEnum('user_status', ['active', 'suspended', 'banned', 'pending']);
export const languageEnum = pgEnum('language', ['es', 'en']);
export const newCategoryEnum = pgEnum('news_category', ['forex', 'tech', 'crypto', 'mercados', 'materias']);
// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  role: userRoleEnum('role').default('user').notNull(),
  deviceToken: varchar('device_token', { length: 255 }),
  profilePictureUrl: varchar('profile_picture_url', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  lastLogin: timestamp('last_login'),
  isActive: boolean('is_active').default(true).notNull(),
});

// Subscriptions table
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  planType: planTypeEnum('plan_type').default('free').notNull(),
  startDate: timestamp('start_date').defaultNow().notNull(),
  endDate: timestamp('end_date'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Alerts table
export const alerts = pgTable('alerts', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }),
  content: text('content'),

  pair: text('pair'),
  entry: text('entry'),
  stopLoss: text('stop_loss'),
  analysis: text('analysis'),

  // Imagen base64
  image: text('image'),
 //URL de bandera
  parOne: text('parOne'),
  parTwo: text('parTwo'),

  // Lista de take profits
  takeProfits: text('take_profits').array(),  // <--- IMPORTANTE

  type: alertTypeEnum('type').default('info').notNull(),
  imageUrl: varchar('image_url', { length: 255 }),
  createdBy: uuid('created_by').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isPublic: boolean('is_public').default(false).notNull(),
  status: alertStatusEnum('status').default('active').notNull(),
}); 

// Password reset tokens table
export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  token: varchar('token', { length: 255 }).unique().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  used: boolean('used').default(false).notNull(),
});

// Email verification tokens table
export const emailVerificationTokens = pgTable('email_verification_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  token: varchar('token', { length: 255 }).unique().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  used: boolean('used').default(false).notNull(),
});

// Pending registrations table - stores user data until email verification
export const pendingRegistrations = pgTable('pending_registrations', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  verificationToken: varchar('verification_token', { length: 255 }).unique().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Refresh tokens table - for remember me functionality
export const refreshTokens = pgTable('refresh_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  token: varchar('token', { length: 500 }).unique().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  isRevoked: boolean('is_revoked').default(false).notNull(),
  deviceInfo: varchar('device_info', { length: 255 }), // Optional device information
});

// Adverts table - for announcements and notifications
export const adverts = pgTable('adverts', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(),
  image: text('image'), // Base64 encoded image or null
  isFeatured: boolean('is_featured').default(false).notNull(),
  createdBy: uuid('created_by').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// News table - for news articles and updates
export const news = pgTable('news', {
  id: uuid('id').primaryKey().defaultRandom(),
  author: varchar('author', { length: 255 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  publishedAt: timestamp('published_at').notNull(),
  content: text('content'),
  newsUrl: varchar('news_url', { length: 500 }),
  image: text('image'), // Base64 encoded image or null
  language: languageEnum('language').default('es').notNull(),
  createdBy: uuid('created_by').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  category: newCategoryEnum('category').notNull(),
});

export const divisas = pgTable('divisas', {
  id: uuid('id').primaryKey().defaultRandom(),
  parone: varchar('parone', { length: 255 }).notNull(),
  partwo: varchar('partwo', { length: 255 }).notNull(),
  language: languageEnum('language').default('es').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
