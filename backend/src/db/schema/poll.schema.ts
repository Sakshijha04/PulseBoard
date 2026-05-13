import {
    pgTable,
    uuid,
    varchar,
    boolean,
    timestamp,
    pgEnum
} from 'drizzle-orm/pg-core'

import { usersTable } from './user.schema.js'

export const respondentTypeEnum = pgEnum(
    'respondent_type',
    ['anonymous', 'authenticated']
)

export const pollsTable = pgTable('polls', {
    pollId: uuid('poll_id').primaryKey().defaultRandom(),

    userId: uuid('user_id')
        .references(() => usersTable.id)
        .notNull(),

    title: varchar('title', { length: 255 }).notNull(),

   typeOfRespondents: respondentTypeEnum(
        'type_of_respondents'
    ).notNull(),

    expiresAt: timestamp('expires_at'),

    isPublished: boolean('is_published')
        .default(false)
        .notNull(),

    createdAt: timestamp('created_at')
        .defaultNow()
        .notNull(),

    updatedAt: timestamp('updated_at')
        .$onUpdate(() => new Date()),
})