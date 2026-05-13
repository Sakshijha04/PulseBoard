import {
    pgTable,
    uuid,
    unique
} from 'drizzle-orm/pg-core'

import { responsesTable } from './response.schema.js'
import { questionsTable } from './question.schema.js'
import { optionsTable } from './option.schema.js'

export const answersTable = pgTable('answers', {
    answerId: uuid('answer_id')
        .primaryKey()
        .defaultRandom(),

    responseId: uuid('response_id')
        .references(() => responsesTable.responseId)
        .notNull(),

    questionId: uuid('question_id')
        .references(() => questionsTable.questionId)
        .notNull(),

    optionId: uuid('option_id')
        .references(() => optionsTable.optionId)
        .notNull(),
},
    (table) => ({
        uniqueResponseQuestion: unique()
            .on(table.responseId, table.questionId),
    })

)