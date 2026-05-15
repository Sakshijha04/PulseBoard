import { useCallback, useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import PollAnalytics, { type AnalyticsData } from "../components/PollAnalytics";
import api from "../services/api";
import { pollEndpoints } from "../services/endpoints";
import socket from "../services/socket";

type PollOption = {
  optionId: string;
  text: string;
  votes?: number;
  count?: number;
};

type PollQuestion = {
  questionId: string;
  questionText: string;
  required: boolean;
  options: PollOption[];
};

type Poll = {
  pollId: string;
  title: string;
  typeOfRespondents: "anonymous" | "authenticated";
  expiresAt: string | null;
  isPublished: boolean;
  questions: PollQuestion[];
};

function optionVotes(option: PollOption) {
  return option.votes ?? option.count ?? 0;
}

function totalVotes(options: PollOption[]) {
  return options.reduce((sum, option) => sum + optionVotes(option), 0);
}

function toAnalyticsData(poll: Poll): AnalyticsData {
  const questions = poll.questions.map((question) => {
    const totalAnswers = totalVotes(question.options);

    return {
      questionId: question.questionId,
      questionText: question.questionText,
      required: question.required,
      totalAnswers,
      options: question.options.map((option) => ({
        optionId: option.optionId,
        text: option.text,
        count: optionVotes(option),
      })),
    };
  });

  return {
    pollId: poll.pollId,
    title: poll.title,
    typeOfRespondents: poll.typeOfRespondents,
    isPublished: poll.isPublished,
    totalResponses: Math.max(0, ...questions.map((question) => question.totalAnswers)),
    questions,
  };
}

function useCountdownLabel(expiresAt: string | null, isExpired: boolean) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!expiresAt) {
      setLabel("No expiry");
      return;
    }

    if (isExpired) {
      setLabel("Expired");
      return;
    }

    const calc = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) return setLabel("Expired");

      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);

      setLabel(
        d > 0 ? `${d}d ${h}h left` : h > 0 ? `${h}h ${m}m left` : `${m}m left`
      );
    };

    calc();
    const id = window.setInterval(calc, 60000);
    return () => window.clearInterval(id);
  }, [expiresAt, isExpired]);

  return label;
}

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15 15" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <circle cx="18" cy="5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="19" r="2.5" />
    <path d="M8.2 10.9l7.4-4.3" />
    <path d="M8.2 13.1l7.4 4.3" />
  </svg>
);

export default function PollPage() {
  const { pollId } = useParams<{ pollId: string }>();
  const location = useLocation();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liveAnalytics, setLiveAnalytics] = useState<AnalyticsData | null>(null);

  const endpoint =
    pollId && location.pathname.startsWith("/protected")
      ? pollEndpoints.protectedPoll(pollId)
      : pollId
        ? pollEndpoints.publicPoll(pollId)
        : null;

  const fetchPoll = useCallback(
    async ({
      showLoading = true,
      resetResponse = true,
    }: {
      showLoading?: boolean;
      resetResponse?: boolean;
    } = {}) => {
      if (!endpoint) {
        setLoading(false);
        setError("Poll id is missing.");
        return;
      }

      try {
        if (showLoading) setLoading(true);
        setError(null);
        setLiveAnalytics(null);

        if (resetResponse) {
          setSubmitted(false);
          setAnswers({});
        }

        const response = await api.get<{ data: Poll }>(endpoint);
        setPoll(response.data.data);
      } catch {
        setPoll(null);
        setError("Unable to load this poll.");
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [endpoint]
  );

  useEffect(() => {
    void fetchPoll();
  }, [fetchPoll]);

  useEffect(() => {
    if (!pollId) return;

    if (!socket.connected) socket.connect();
    socket.emit("join-poll", pollId);

    const handlePollPublished = (payload: { pollId: string }) => {
      if (payload.pollId === pollId) {
        void fetchPoll({ showLoading: false, resetResponse: false });
      }
    };

    const handleAnalyticsUpdate = (payload: {
      pollId: string;
      analytics?: AnalyticsData;
    }) => {
      if (payload.pollId === pollId && payload.analytics) {
        setLiveAnalytics(payload.analytics);
        setPoll((currentPoll) =>
          currentPoll
            ? {
                ...currentPoll,
                isPublished: payload.analytics!.isPublished,
              }
            : currentPoll
        );
      }
    };

    socket.on("poll-published", handlePollPublished);
    socket.on("analytics-update", handleAnalyticsUpdate);

    return () => {
      socket.emit("leave-poll", pollId);
      socket.off("poll-published", handlePollPublished);
      socket.off("analytics-update", handleAnalyticsUpdate);
    };
  }, [fetchPoll, pollId]);

  useEffect(() => {
    if (!poll?.expiresAt) {
      setIsExpired(false);
      return;
    }

    setIsExpired(Date.now() > new Date(poll.expiresAt).getTime());
    const timeLeft = new Date(poll.expiresAt).getTime() - Date.now();
    if (timeLeft <= 0) return;

    const timer = window.setTimeout(() => setIsExpired(true), timeLeft);
    return () => window.clearTimeout(timer);
  }, [poll?.expiresAt]);

  const showResults = !!poll && poll.isPublished;
  const showActive = !!poll && !isExpired && !poll.isPublished;
  const showExpired = !!poll && isExpired && !poll.isPublished;
  const showResultsView = showResults;
  const showVotingForm = showActive && !submitted;

  const requiredAnswered =
    poll?.questions
      .filter((question) => question.required)
      .every((question) => answers[question.questionId]) ?? false;

  const countdownLabel = useCountdownLabel(poll?.expiresAt ?? null, isExpired);

  const handleSelect = (questionId: string, optionId: string) => {
    if (!showVotingForm) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (!poll || !requiredAnswered) return;

    await api.post("/poll/submit-response", {
      pollId: poll.pollId,
      answers: Object.entries(answers).map(([questionId, optionId]) => ({
        questionId,
        optionId,
      })),
    });

    setSubmitted(true);
  };

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7fafa] px-4 py-10 text-center text-[13px] text-gray-500">
        Loading poll...
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="min-h-screen bg-[#f7fafa] px-4 py-10 text-center text-[13px] text-red-500">
        {error ?? "Poll not found."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7fafa]">
      <div className="mx-auto max-w-[760px] px-4 py-4">
        <div className="rounded-[28px] border border-gray-300 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.05)] sm:p-7">
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {showExpired && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-500">
                    <LockIcon /> Expired
                  </span>
                )}
                {showResults && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-2.5 py-1 text-[11px] font-medium text-teal-600">
                    Published · Results
                  </span>
                )}
                {showActive && !submitted && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-600">
                    Active
                  </span>
                )}
              </div>

              <button
                type="button"
                aria-label="Share poll"
                title="Share poll"
                onClick={handleShare}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-600"
              >
                {copied ? (
                  <span className="text-[11px] font-semibold text-teal-600">OK</span>
                ) : (
                  <ShareIcon />
                )}
              </button>
            </div>

            <h1 className="mb-2 text-[24px] font-bold leading-snug tracking-tight text-gray-900">
              {poll.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 text-[12px] capitalize text-gray-400">
                <UserIcon /> {poll.typeOfRespondents}
              </span>
              <span className="flex items-center gap-1.5 text-[12px] text-gray-400">
                <ClockIcon /> {countdownLabel}
              </span>
            </div>
          </div>

          {showExpired && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-red-500">
              <LockIcon />
              <div>
                <p className="text-[13px] font-semibold text-red-600">This poll has expired</p>
                <p className="mt-0.5 text-[12px] text-red-400">Voting is no longer available.</p>
              </div>
            </div>
          )}

          {submitted && !isExpired && (
            <div className="mb-6 rounded-xl border border-teal-100 bg-teal-50 px-5 py-4">
              <p className="text-[13px] font-semibold text-teal-700">Response submitted!</p>
              <p className="mt-0.5 text-[12px] text-teal-500">Thank you for participating.</p>
            </div>
          )}

          {showResultsView ? (
            <PollAnalytics data={liveAnalytics ?? toAnalyticsData(poll)} />
          ) : submitted ? (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 px-5 py-5 text-[13px] text-gray-500">
              Results will be visible after the poll owner publishes them.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {poll.questions.map((question, questionIndex) => (
                <div key={question.questionId} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_1px_6px_rgba(0,0,0,0.04)]">
                  <div className="mb-4 flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 text-[11px] font-bold text-teal-600">
                      {questionIndex + 1}
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold leading-snug text-gray-900">
                        {question.questionText}
                        {question.required && <span className="ml-1 text-red-400">*</span>}
                      </p>
                      {!question.required && (
                        <p className="mt-0.5 text-[11px] text-gray-400">Optional</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {question.options.map((option) => {
                      const selected = answers[question.questionId] === option.optionId;

                      return (
                        <button
                          key={option.optionId}
                          type="button"
                          disabled={isExpired}
                          onClick={() => handleSelect(question.questionId, option.optionId)}
                          className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-100 ${
                            isExpired
                              ? "cursor-not-allowed border-gray-100 bg-gray-50 text-gray-400"
                              : selected
                                ? "border-teal-400 bg-teal-50 text-teal-800"
                                : "border-gray-200 bg-white text-gray-700 hover:border-teal-300 hover:bg-teal-50/40"
                          }`}
                        >
                          <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-100 ${
                            selected ? "border-teal-500 bg-teal-500" : isExpired ? "border-gray-200" : "border-gray-300"
                          }`}>
                            {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                          </span>
                          <span className="text-[13px] font-medium">{option.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {showVotingForm && (
            <div className="mt-6">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!requiredAnswered}
                className={`h-11 w-full rounded-xl text-[14px] font-semibold transition-all duration-150 ${
                  requiredAnswered
                    ? "bg-teal-600 text-white shadow-sm hover:bg-teal-700"
                    : "cursor-not-allowed bg-gray-100 text-gray-400"
                }`}
              >
                Submit Response
              </button>
              {!requiredAnswered && (
                <p className="mt-2 text-center text-[11px] text-gray-400">
                  Answer all required questions to submit.
                </p>
              )}
            </div>
          )}

          <div className="mt-10 text-center">
            <p className="text-[11px] text-gray-300">
              Powered by <span className="font-medium text-teal-400">Pulseboard</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
