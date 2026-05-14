import { db } from '../../db/index.js'

import { pollsTable }
from '../../db/schema/poll.schema.js'

import { questionsTable }
from '../../db/schema/question.schema.js'

import { optionsTable }
from '../../db/schema/option.schema.js'

import type {
    CreatePollPayload
} from './types.js'


class PollService {

    public async createPoll(
        body: CreatePollPayload,
        userId: string
    ) {

        const {
            title,
            typeOfRespondents,
            expiresAt,
            questions
        } = body


        // CREATE POLL

        const [createdPoll] =
            await db
                .insert(pollsTable)
                .values({
                    title,
                    typeOfRespondents,
                    expiresAt,
                    userId
                })
                .returning()


        // CREATE QUESTIONS

        for (const question of questions) {

            const [createdQuestion] =
                await db
                    .insert(questionsTable)
                    .values({
                        pollId:
                            createdPoll!.pollId,

                        questionText:
                            question.questionText,

                        required:
                            question.required
                    })
                    .returning()


            // CREATE OPTIONS

            for (const option of question.options) {

                await db
                    .insert(optionsTable)
                    .values({
                        questionId:
                            createdQuestion!.questionId,

                        text:
                            option.text
                    })
            }
        }


        return {

            success: true,

            data: createdPoll
        }
    }
}

export default PollService