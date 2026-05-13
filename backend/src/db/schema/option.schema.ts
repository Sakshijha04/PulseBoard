import {
    pgTable,
    uuid,
    text,
} from 'drizzle-orm/pg-core'

import { questionsTable } from './question.schema.js'

export const optionsTable = pgTable('options', {
    optionId: uuid('option_id')
        .primaryKey()
        .defaultRandom(),

    questionId: uuid('question_id')
        .references(() => questionsTable.questionId)
        .notNull(),

    text: text('text').notNull(),
})