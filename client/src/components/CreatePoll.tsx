import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import api from "../services/api";
import { pollEndpoints } from "../services/endpoints";

type Option = { text: string };
type Question = { questionText: string; required: boolean; options: Option[] };
type PollForm = {
  title: string;
  typeOfRespondents: "anonymous" | "authenticated";
  expiresAt: string;
  questions: Question[];
};

const emptyPoll: PollForm = {
  title: "",
  typeOfRespondents: "anonymous",
  expiresAt: "",
  questions: [
    { questionText: "", required: false, options: [{ text: "" }, { text: "" }] },
  ],
};

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" />
  </svg>
);

const DragIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-gray-300">
    <circle cx="8" cy="6" r=".5" fill="currentColor" />
    <circle cx="16" cy="6" r=".5" fill="currentColor" />
    <circle cx="8" cy="12" r=".5" fill="currentColor" />
    <circle cx="16" cy="12" r=".5" fill="currentColor" />
    <circle cx="8" cy="18" r=".5" fill="currentColor" />
    <circle cx="16" cy="18" r=".5" fill="currentColor" />
  </svg>
);

export default function CreatePoll({
  onPollCreated,
}: {
  onPollCreated?: () => void | Promise<void>;
}) {
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PollForm>({ defaultValues: emptyPoll });

  const {
    fields: questions,
    append: addQuestion,
    remove: removeQuestion,
  } = useFieldArray({ control, name: "questions" });

  const onSubmit = async (data: PollForm) => {
    try {
      setIsSubmitting(true);
      setApiError(null);
      await api.post(pollEndpoints.create, data);
      reset(emptyPoll);
      await onPollCreated?.();
    } catch (error: any) {
      setApiError(error.response?.data?.message ?? "Poll creation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
      <div className="hide-scrollbar flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 sm:gap-6 sm:px-7 sm:py-6">
        <div>
          <h2 className="text-[15px] font-semibold text-gray-900">Create Poll</h2>
          <p className="mt-0.5 text-[12px] text-gray-400">Fill in your poll details and add questions.</p>
        </div>

        {apiError && (
          <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-500">
            {apiError}
          </p>
        )}

        <Section label="Poll title" error={errors.title?.message}>
          <input
            {...register("title", { required: "Title is required" })}
            placeholder="e.g. Frontend Developer Survey"
            className={inp(!!errors.title)}
          />
        </Section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Section label="Respondents">
            <Controller
              control={control}
              name="typeOfRespondents"
              render={({ field }) => (
                <div className="flex gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1">
                  {(["anonymous", "authenticated"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => field.onChange(value)}
                      className={`flex-1 rounded-lg py-1.5 text-[12px] font-medium capitalize transition-all duration-100 ${
                        field.value === value
                          ? "border border-gray-200 bg-white text-gray-900 shadow-sm"
                          : "text-gray-400 hover:text-gray-600"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              )}
            />
          </Section>

          <Section label="Expires at" error={errors.expiresAt?.message}>
            <input
              type="datetime-local"
              {...register("expiresAt", { required: "Expiry is required" })}
              className={inp(!!errors.expiresAt)}
            />
          </Section>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[13px] font-semibold text-gray-800">Questions</span>
            <button
              type="button"
              onClick={() =>
                addQuestion({
                  questionText: "",
                  required: false,
                  options: [{ text: "" }, { text: "" }],
                })
              }
              className="flex items-center gap-1.5 text-[12px] font-medium text-teal-600 transition-colors hover:text-teal-700"
            >
              <PlusIcon /> Add question
            </button>
          </div>

          {questions.map((question, questionIndex) => (
            <QuestionBlock
              key={question.id}
              questionIndex={questionIndex}
              control={control}
              register={register}
              errors={errors}
              onRemove={questions.length > 1 ? () => removeQuestion(questionIndex) : undefined}
            />
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-gray-100 bg-white px-4 py-4 sm:px-7">
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full rounded-lg bg-gray-900 px-5 text-[13px] font-medium text-white shadow-sm transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300 sm:h-9 sm:w-auto"
        >
          {isSubmitting ? "Creating..." : "Create Poll"}
        </button>
      </div>
    </form>
  );
}

function QuestionBlock({ questionIndex, control, register, errors, onRemove }: any) {
  const {
    fields: options,
    append: addOption,
    remove: removeOption,
  } = useFieldArray({
    control,
    name: `questions.${questionIndex}.options`,
  });

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-2">
        <div className="flex flex-1 flex-col gap-1">
          <input
            {...register(`questions.${questionIndex}.questionText`, { required: "Required" })}
            placeholder={`Question ${questionIndex + 1}`}
            className={inp(!!errors.questions?.[questionIndex]?.questionText)}
          />
          {errors.questions?.[questionIndex]?.questionText && (
            <p className="text-[11px] text-teal-400">
              {errors.questions[questionIndex].questionText.message}
            </p>
          )}
        </div>

        <Controller
          control={control}
          name={`questions.${questionIndex}.required`}
          render={({ field }) => (
            <label className="flex shrink-0 cursor-pointer items-center gap-1.5 sm:mt-2.5">
              <div
                onClick={() => field.onChange(!field.value)}
                className={`flex h-4 w-4 items-center justify-center rounded border transition-colors duration-100 ${
                  field.value ? "border-teal-600 bg-teal-600" : "border-gray-300 bg-white hover:border-gray-400"
                }`}
              >
                {field.value && (
                  <svg viewBox="0 0 12 12" fill="none" className="h-2.5 w-2.5">
                    <polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span className="select-none text-[12px] text-gray-400">Required</span>
            </label>
          )}
        />

        {onRemove && (
          <button type="button" onClick={onRemove} className="shrink-0 self-start text-gray-300 transition-colors hover:text-teal-400 sm:mt-2.5">
            <TrashIcon />
          </button>
        )}
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Options</p>

      <div className="flex flex-col gap-2">
        {options.map((option: any, optionIndex: number) => (
          <div key={option.id} className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3">
            <span className="shrink-0 cursor-grab text-gray-300"><DragIcon /></span>
            <input
              {...register(`questions.${questionIndex}.options.${optionIndex}.text`, { required: true })}
              placeholder={`Option ${optionIndex + 1}`}
              className="flex-1 bg-transparent text-[13px] text-gray-800 placeholder-gray-300 outline-none"
            />
            {options.length > 1 && (
              <button type="button" onClick={() => removeOption(optionIndex)} className="shrink-0 text-gray-300 transition-colors hover:text-teal-400">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-3.5 w-3.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => addOption({ text: "" })}
          className="mt-0.5 flex w-fit items-center gap-1.5 text-[12px] text-gray-400 transition-colors hover:text-teal-600"
        >
          <PlusIcon /> Add option
        </button>
      </div>
    </div>
  );
}

function Section({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] font-medium text-gray-600">{label}</label>
      {children}
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
}

function inp(hasError: boolean) {
  return `h-9 w-full px-3 rounded-lg border text-[13px] text-gray-800 placeholder-gray-300 outline-none transition-all bg-white ${
    hasError
      ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-50"
      : "border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-50"
  }`;
}
