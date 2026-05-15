import { db } from '../../db/index.js'
import { eq,and } from 'drizzle-orm'

import { pollsTable } from '../../db/schema/poll.schema.js'
import { questionsTable } from '../../db/schema/question.schema.js'
import { optionsTable } from '../../db/schema/option.schema.js'
import { answersTable }
from '../../db/schema/answer.schema.js'

import { responsesTable }
from '../../db/schema/response.schema.js'

import type { CreatePollPayload } from './types.js'
import { io }
from '../../socket/index.js'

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


        // 1. CREATE POLL
        const [createdPoll] =
            await db.insert(pollsTable)
                .values({
                    title,
                    typeOfRespondents,
                    expiresAt: new Date(expiresAt), // important conversion
                    userId
                })
                .returning()


        const formattedQuestions: any[] = []


        // 2. CREATE QUESTIONS
        for (const question of questions) {

            const [createdQuestion] =
                await db.insert(questionsTable)
                    .values({
                        pollId: createdPoll!.pollId,
                        questionText: question.questionText,
                        required: question.required
                    })
                    .returning()


            const formattedOptions: any[] = []


            // 3. CREATE OPTIONS
            for (const option of question.options) {

                const [createdOption] =
                    await db.insert(optionsTable)
                        .values({
                            questionId: createdQuestion!.questionId,
                            text: option.text
                        })
                        .returning()

                formattedOptions.push({
                    optionId: createdOption!.optionId,
                    text: createdOption!.text
                })
            }


            formattedQuestions.push({
                questionId: createdQuestion!.questionId,
                questionText: createdQuestion!.questionText,
                required: createdQuestion!.required,
                options: formattedOptions
            })
        }


        // 4. FINAL RESPONSE
        return {
            success: true,
            data: {
                pollId: createdPoll!.pollId,
                title: createdPoll!.title,
                typeOfRespondents: createdPoll!.typeOfRespondents,
                expiresAt: createdPoll!.expiresAt,
                isPublished: createdPoll!.isPublished,
                questions: formattedQuestions
            }
        }
    }

    public async updatePoll(
        pollId: string,
        body: CreatePollPayload,
        userId: string
    ) {

        const {
            title,
            typeOfRespondents,
            expiresAt,
            questions
        } = body


        // CHECK POLL EXISTS

        const [existingPoll] =
            await db
                .select()
                .from(pollsTable)
                .where(
                    eq(
                        pollsTable.pollId,
                        pollId
                    )
                )


        if (!existingPoll) {

            return {
                success: false,
                message: 'poll not found'
            }
        }


        // OWNERSHIP CHECK

        if (
            existingPoll.userId !== userId
        ) {

            return {
                success: false,
                message:
                    'you are not allowed to update this poll'
            }
        }


        // UPDATE POLL

        const [updatedPoll] =
            await db
                .update(pollsTable)
                .set({
                    title,
                    typeOfRespondents,
                    expiresAt:
                        new Date(expiresAt)
                })
                .where(
                    eq(
                        pollsTable.pollId,
                        pollId
                    )
                )
                .returning()


        const formattedQuestions:
            any[] = []


        // QUESTIONS LOOP

        for (const question of questions) {

            let questionRecord


            // UPDATE QUESTION

            if (question.questionId) {

                const [updatedQuestion] =
                    await db
                        .update(questionsTable)
                        .set({
                            questionText:
                                question.questionText,

                            required:
                                question.required
                        })
                        .where(
                            eq(
                                questionsTable.questionId,
                                question.questionId
                            )
                        )
                        .returning()

                questionRecord =
                    updatedQuestion

            }

            // CREATE QUESTION

            else {

                const [createdQuestion] =
                    await db
                        .insert(questionsTable)
                        .values({
                            pollId,

                            questionText:
                                question.questionText,

                            required:
                                question.required
                        })
                        .returning()

                questionRecord =
                    createdQuestion
            }

            if (!questionRecord) {

                return {
                    success: false,
                    message: 'question update failed'
                }
            }


            const formattedOptions:
                any[] = []


            // OPTIONS LOOP

            for (const option of question.options) {


                // UPDATE OPTION

                if (option.optionId) {

                    const [updatedOption] =
                        await db
                            .update(optionsTable)
                            .set({
                                text:
                                    option.text
                            })
                            .where(
                                eq(
                                    optionsTable.optionId,
                                    option.optionId
                                )
                            )
                            .returning()

                    formattedOptions.push(
                        updatedOption
                    )
                }


                // CREATE OPTION

                else {

                    const [createdOption] =
                        await db
                            .insert(optionsTable)
                            .values({
                                questionId:
                                    questionRecord.questionId,

                                text:
                                    option.text
                            })
                            .returning()

                    formattedOptions.push(
                        createdOption
                    )
                }
            }


            formattedQuestions.push({
                questionId:
                    questionRecord.questionId,

                questionText:
                    questionRecord.questionText,

                required:
                    questionRecord.required,

                options:
                    formattedOptions
            })
        }


        return {

            success: true,

            data: {

                pollId:
                    updatedPoll!.pollId,

                title:
                    updatedPoll!.title,

                typeOfRespondents:
                    updatedPoll!.typeOfRespondents,

                expiresAt:
                    updatedPoll!.expiresAt,

                questions:
                    formattedQuestions
            }
        }
    }

    public async deletePoll(
        pollId: string,
        userId: string
    ) {

        // CHECK POLL EXISTS

        const [existingPoll] =
            await db
                .select()
                .from(pollsTable)
                .where(
                    eq(
                        pollsTable.pollId,
                        pollId
                    )
                )


        if (!existingPoll) {

            return {
                success: false,
                message: 'poll not found'
            }
        }


        // OWNERSHIP CHECK

        if (
            existingPoll.userId !== userId
        ) {

            return {
                success: false,
                message:
                    'you are not allowed to delete this poll'
            }
        }


        // GET QUESTIONS

        const questions =
            await db
                .select()
                .from(questionsTable)
                .where(
                    eq(
                        questionsTable.pollId,
                        pollId
                    )
                )


        // DELETE OPTIONS

        for (const question of questions) {

            await db
                .delete(optionsTable)
                .where(
                    eq(
                        optionsTable.questionId,
                        question.questionId
                    )
                )
        }


        // DELETE QUESTIONS

        await db
            .delete(questionsTable)
            .where(
                eq(
                    questionsTable.pollId,
                    pollId
                )
            )


        // GET RESPONSES

        const responses =
            await db
                .select()
                .from(responsesTable)
                .where(
                    eq(
                        responsesTable.pollId,
                        pollId
                    )
                )


        // DELETE ANSWERS

        for (const response of responses) {

            await db
                .delete(answersTable)
                .where(
                    eq(
                        answersTable.responseId,
                        response.responseId
                    )
                )
        }


        // DELETE RESPONSES

        await db
            .delete(responsesTable)
            .where(
                eq(
                    responsesTable.pollId,
                    pollId
                )
            )


        // DELETE POLL

        await db
            .delete(pollsTable)
            .where(
                eq(
                    pollsTable.pollId,
                    pollId
                )
            )


        return {
            success: true
        }
    }

    public async getPoll(
        pollId: string
    ) {

        // FETCH POLL

        const [poll] =
            await db
                .select()
                .from(pollsTable)
                .where(
                    eq(
                        pollsTable.pollId,
                        pollId
                    )
                )


        // POLL NOT FOUND

        if (!poll) {

            return {

                success: false,

                message:
                    'poll not found'
            }
        }


        // FETCH QUESTIONS

        const questions =
            await db
                .select()
                .from(questionsTable)
                .where(
                    eq(
                        questionsTable.pollId,
                        pollId
                    )
                )


        const formattedQuestions:
            any[] = []


        // FETCH OPTIONS

        for (const question of questions) {

            const options =
                await db
                    .select()
                    .from(optionsTable)
                    .where(
                        eq(
                            optionsTable.questionId,
                            question.questionId
                        )
                    )

            const formattedOptions =
                []

            for (const option of options) {

                const answerCount =
                    poll.isPublished
                        ? await db
                            .select()
                            .from(answersTable)
                            .where(
                                eq(
                                    answersTable.optionId,
                                    option.optionId
                                )
                            )
                        : []

                formattedOptions.push({
                    ...option,
                    count:
                        answerCount.length
                })
            }


            formattedQuestions.push({

                questionId:
                    question.questionId,

                questionText:
                    question.questionText,

                required:
                    question.required,

                options
                    : formattedOptions
            })
        }


        return {

            success: true,

            data: {

                pollId:
                    poll.pollId,

                title:
                    poll.title,

                typeOfRespondents:
                    poll.typeOfRespondents,

                expiresAt:
                    poll.expiresAt,

                isPublished:
                    poll.isPublished,

                questions:
                    formattedQuestions
            }
        }
    }

    public async getMyPolls(
        userId: string
    ) {

        const polls =
            await db
                .select()
                .from(pollsTable)
                .where(
                    eq(
                        pollsTable.userId,
                        userId
                    )
                )


        return {

            success: true,

            data: polls
        }
    }

    public async submitResponse(
        body: any
    ) {

        const {
            pollId,
            answers
        } = body


        // FETCH POLL

        const [poll] =
            await db
                .select()
                .from(pollsTable)
                .where(
                    eq(
                        pollsTable.pollId,
                        pollId
                    )
                )


        // POLL NOT FOUND

        if (!poll) {

            return {

                success: false,

                message:
                    'poll not found'
            }
        }


        // CHECK EXPIRY

        const currentTime =
            new Date()


        if (

            poll.expiresAt

            &&

            currentTime >
            poll.expiresAt
        ) {

            return {

                success: false,

                message:
                    'poll has expired'
            }
        }


        // FETCH QUESTIONS

        const questions =
            await db
                .select()
                .from(questionsTable)
                .where(
                    eq(
                        questionsTable.pollId,
                        pollId
                    )
                )


        // REQUIRED QUESTION VALIDATION

        for (const question of questions) {

            if (question.required) {

                const answerExists =
                    answers.find(
                        (answer: any) =>
                            answer.questionId
                            ===
                            question.questionId
                    )


                if (!answerExists) {

                    return {

                        success: false,

                        message:
                            'all required questions must be answered'
                    }
                }
            }
        }


        // CREATE RESPONSE

        const [createdResponse] =
            await db
                .insert(responsesTable)
                .values({
                    pollId
                })
                .returning()


        // INSERT ANSWERS

        for (const answer of answers) {

            await db
                .insert(answersTable)
                .values({

                    responseId:
                        createdResponse!.responseId,

                    questionId:
                        answer.questionId,

                    optionId:
                        answer.optionId
                })
        }


        // TOTAL RESPONSES

        const allResponses =
            await db
                .select()
                .from(responsesTable)
                .where(
                    eq(
                        responsesTable.pollId,
                        pollId
                    )
                )


        const analytics:
            any[] = []

        for (const question of questions) {

            const options =
                await db
                    .select()
                    .from(optionsTable)
                    .where(
                        eq(
                            optionsTable.questionId,
                            question.questionId
                        )
                    )

            const optionStats =
                []

            for (const option of options) {

                const answerCount =
                    await db
                        .select()
                        .from(answersTable)
                        .where(
                            eq(
                                answersTable.optionId,
                                option.optionId
                            )
                        )

                optionStats.push({
                    optionId:
                        option.optionId,
                    text:
                        option.text,
                    count:
                        answerCount.length
                })
            }

            analytics.push({
                questionId:
                    question.questionId,
                questionText:
                    question.questionText,
                required:
                    question.required,
                totalAnswers:
                    optionStats.reduce(
                        (acc, o) =>
                            acc + o.count,
                        0
                    ),
                options:
                    optionStats
            })
        }


        io.to(pollId).emit(

            'analytics-update',

            {

                pollId,

                analytics: {
                    pollId:
                        poll.pollId,
                    title:
                        poll.title,
                    typeOfRespondents:
                        poll.typeOfRespondents,
                    isPublished:
                        poll.isPublished,
                    totalResponses:
                        allResponses.length,
                    questions:
                        analytics
                }
            }
        )


        return {

            success: true,

            data: createdResponse
        }
    }

    public async publishPoll(
        pollId: string,
        userId: string
    ) {

        // FETCH POLL

        const [poll] =
            await db
                .select()
                .from(pollsTable)
                .where(
                    eq(
                        pollsTable.pollId,
                        pollId
                    )
                )


        // NOT FOUND

        if (!poll) {

            return {
                success: false,
                message:
                    'poll not found'
            }
        }


        // CHECK OWNER

        if (
            poll.userId !== userId
        ) {

            return {
                success: false,
                message:
                    'unauthorized action'
            }
        }


        // ALREADY PUBLISHED

        if (poll.isPublished) {

            return {
                success: false,
                message:
                    'poll already published'
            }
        }


        // UPDATE POLL

        const [updatedPoll] =
            await db
                .update(pollsTable)
                .set({
                    isPublished: true
                })
                .where(
                    and(
                        eq(
                            pollsTable.pollId,
                            pollId
                        ),
                        eq(
                            pollsTable.userId,
                            userId
                        )
                    )
                )
                .returning()

        io.to(pollId).emit(
            'poll-published',
            {
                pollId
            }
        )


        return {
            success: true,
            data: updatedPoll
        }
    }

    public async getAnalytics(
        pollId: string,
        userId: string
    ) {

        // FETCH POLL

        const [poll] =
            await db
                .select()
                .from(pollsTable)
                .where(
                    eq(
                        pollsTable.pollId,
                        pollId
                    )
                )


        if (!poll) {

            return {
                success: false,
                message:
                    'poll not found'
            }
        }


        // AUTH CHECK (ONLY CREATOR CAN SEE ANALYTICS)

        if (
            poll.userId !== userId
        ) {

            return {
                success: false,
                message:
                    'unauthorized access'
            }
        }


        // TOTAL RESPONSES

        const responses =
            await db
                .select()
                .from(responsesTable)
                .where(
                    eq(
                        responsesTable.pollId,
                        pollId
                    )
                )


        const totalResponses =
            responses.length


        // FETCH QUESTIONS

        const questions =
            await db
                .select()
                .from(questionsTable)
                .where(
                    eq(
                        questionsTable.pollId,
                        pollId
                    )
                )


        const analytics:
            any[] = []


        // BUILD QUESTION-WISE ANALYTICS

        for (const question of questions) {

            const options =
                await db
                    .select()
                    .from(optionsTable)
                    .where(
                        eq(
                            optionsTable.questionId,
                            question.questionId
                        )
                    )


            const optionStats =
                []


            for (const option of options) {

                const answerCount =
                    await db
                        .select()
                        .from(answersTable)
                        .where(
                            eq(
                                answersTable.optionId,
                                option.optionId
                            )
                        )


                optionStats.push({

                    optionId:
                        option.optionId,

                    text:
                        option.text,

                    count:
                        answerCount.length
                })
            }


            analytics.push({

                questionId:
                    question.questionId,

                questionText:
                    question.questionText,

                required:
                    question.required,

                totalAnswers:
                    optionStats.reduce(
                        (acc, o) =>
                            acc + o.count,
                        0
                    ),

                options:
                    optionStats
            })
        }


        // FINAL RESPONSE

        return {

            success: true,

            data: {

                pollId:
                    poll.pollId,

                title:
                    poll.title,

                typeOfRespondents:
                    poll.typeOfRespondents,

                isPublished:
                    poll.isPublished,

                totalResponses,

                questions:
                    analytics
            }
        }
    }



}

export default PollService
