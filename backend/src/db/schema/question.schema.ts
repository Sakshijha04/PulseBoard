import {
    pgTable,
    uuid,
    text,
    boolean,
} from 'drizzle-orm/pg-core'

import { pollsTable } from './poll.schema.js'

export const questionsTable = pgTable('questions', {
    questionId: uuid('question_id')
        .primaryKey()
        .defaultRandom(),

    pollId: uuid('poll_id')
        .references(() => pollsTable.pollId)
        .notNull(),

    questionText: text('question_text').notNull(),

    required: boolean('required')
        .default(false)
        .notNull(),
})