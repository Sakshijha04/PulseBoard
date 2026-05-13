import {
    pgTable,
    uuid,
    timestamp,
} from 'drizzle-orm/pg-core'

import { pollsTable } from './poll.schema.js'
import { usersTable } from './user.schema.js'

export const responsesTable = pgTable('responses', {
    responseId: uuid('response_id')
        .primaryKey()
        .defaultRandom(),

    pollId: uuid('poll_id')
        .references(() => pollsTable.pollId)
        .notNull(),

    userId: uuid('user_id')
        .references(() => usersTable.id),

    submittedAt: timestamp('submitted_at')
        .defaultNow()
        .notNull(),
})