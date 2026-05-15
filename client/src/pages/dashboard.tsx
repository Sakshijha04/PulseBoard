import { useEffect, useState } from "react";
import CreatePoll from "../components/CreatePoll";
import PollAnalytics, {
  type AnalyticsData,
} from "../components/PollAnalytics";
import api from "../services/api";
import { authEndpoints, pollEndpoints } from "../services/endpoints";
import socket from "../services/socket";

type PollSummary = {
  pollId: string;
  title: string;
  typeOfRespondents: "anonymous" | "authenticated";
  expiresAt: string | null;
  isPublished: boolean;
  createdAt: string;
};

function PulseLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      </div>
      <span className="text-[18px] font-semibold tracking-tight text-gray-900">
        Pulse<span className="text-teal-600">board</span>
      </span>
    </div>
  );
}

function ProfileControl() {
  return (
    <div className="group relative">
      <button className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-orange-100 text-[13px] font-bold text-teal-600 shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition hover:border-orange-200 hover:bg-orange-50">
        SJ
      </button>

      <div className="pointer-events-none absolute right-0 top-[calc(100%+12px)] w-52 rounded-2xl border border-gray-200 bg-white p-3 opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.10)] transition duration-200 group-hover:pointer-events-auto group-hover:opacity-100">
        <div className="flex items-center gap-3 rounded-xl">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
            <span className="text-[13px] font-bold text-teal-600">SJ</span>
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-gray-900">
              Sakshi Jha
            </p>
            <p className="truncate text-[11px] text-gray-400">
              sakshi@gmail.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getPollLink(poll: PollSummary) {
  const path =
    poll.typeOfRespondents === "anonymous"
      ? `/public/${poll.pollId}`
      : `/protected/${poll.pollId}`;

  return `${window.location.origin}${path}`;
}

function formatDate(value: string | null) {
  if (!value) return "No expiry";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function MyPollsCard({
  polls,
  selectedPollId,
  loading,
  error,
  onSelectPoll,
}: {
  polls: PollSummary[];
  selectedPollId: string | null;
  loading: boolean;
  error: string | null;
  onSelectPoll: (poll: PollSummary) => void;
}) {
  const [copiedPollId, setCopiedPollId] = useState<string | null>(null);

  const handleCopyLink = async (poll: PollSummary) => {
    await navigator.clipboard.writeText(getPollLink(poll));
    setCopiedPollId(poll.pollId);
    window.setTimeout(() => setCopiedPollId(null), 1400);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-600">
          My Polls
        </p>
        <h2 className="mt-1 text-[18px] font-semibold text-gray-900">
          Select a poll to view analytics
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-gray-500">
          The latest poll is selected automatically when this page loads.
        </p>
      </div>

      <div className="hide-scrollbar flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
        {loading && polls.length === 0 && (
          <p className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-4 text-[13px] text-gray-500">
            Loading your polls...
          </p>
        )}

        {!loading && error && (
          <p className="rounded-2xl border border-red-100 bg-red-50 px-4 py-4 text-[13px] text-red-500">
            {error}
          </p>
        )}

        {!loading && !error && polls.length === 0 && (
          <p className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-4 text-[13px] text-gray-500">
            No polls found yet.
          </p>
        )}

        <div className="flex flex-col gap-3">
          {polls.map((poll) => {
            const selected = poll.pollId === selectedPollId;

            return (
              <div
                key={poll.pollId}
                onClick={() => onSelectPoll(poll)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectPoll(poll);
                  }
                }}
                role="button"
                tabIndex={0}
                className={`flex w-full flex-col gap-3 rounded-2xl border px-4 py-3 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                  selected
                    ? "border-teal-300 bg-teal-50"
                    : "border-gray-200 bg-white hover:border-teal-200 hover:bg-gray-50"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[14px] font-semibold text-gray-900">
                      {poll.title}
                    </p>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-gray-500">
                      {poll.typeOfRespondents}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-gray-400">
                    Expires {formatDate(poll.expiresAt)} ·{" "}
                    {poll.isPublished ? "Published" : "Draft"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    void handleCopyLink(poll);
                  }}
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white px-3 text-[12px] font-semibold text-teal-600 shadow-sm transition hover:border-teal-200 hover:bg-teal-50"
                >
                  {copiedPollId === poll.pollId
                    ? "Copied"
                    : "Public poll link"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const Dashboard = () => {
  const [polls, setPolls] = useState<PollSummary[]>([]);
  const [selectedPollId, setSelectedPollId] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [pollsLoading, setPollsLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [publishingPollId, setPublishingPollId] = useState<string | null>(null);
  const [pollsError, setPollsError] = useState<string | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  const fetchMyPolls = async (showLoading = true) => {
    try {
      if (showLoading) setPollsLoading(true);
      setPollsError(null);

      const response = await api.get<{ data: PollSummary[] }>(
        pollEndpoints.myPolls
      );
      const sortedPolls = [...response.data.data].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setPolls(sortedPolls);
      setSelectedPollId(sortedPolls[0]?.pollId ?? null);
    } catch (error) {
      setPollsError("Unable to load your polls right now.");
    } finally {
      if (showLoading) setPollsLoading(false);
    }
  };

  useEffect(() => {
    void fetchMyPolls();
  }, []);

  const fetchAnalytics = async (pollId: string, showLoading = true) => {
    try {
      if (showLoading) setAnalyticsLoading(true);
      setAnalyticsError(null);

      const response = await api.get<{ data: AnalyticsData }>(
        pollEndpoints.analytics(pollId)
      );

      setAnalytics(response.data.data);
    } catch (error) {
      setAnalytics(null);
      setAnalyticsError("Unable to load analytics for this poll.");
    } finally {
      if (showLoading) setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedPollId) {
      setAnalytics(null);
      return;
    }

    void fetchAnalytics(selectedPollId);

    if (!socket.connected) socket.connect();
    socket.emit("join-poll", selectedPollId);

    const handleAnalyticsUpdate = (payload: {
      pollId: string;
      analytics?: AnalyticsData;
    }) => {
      if (payload.pollId === selectedPollId) {
        if (payload.analytics) setAnalytics(payload.analytics);
      }
    };

    socket.on("analytics-update", handleAnalyticsUpdate);

    return () => {
      socket.emit("leave-poll", selectedPollId);
      socket.off("analytics-update", handleAnalyticsUpdate);
    };
  }, [selectedPollId]);

  const handlePublishPoll = async (pollId: string) => {
    try {
      setPublishingPollId(pollId);
      setAnalyticsError(null);

      await api.patch(pollEndpoints.publish(pollId));
      await fetchMyPolls();

      await fetchAnalytics(pollId, false);
      setSelectedPollId(pollId);
    } catch (error) {
      setAnalyticsError("Unable to publish this poll.");
    } finally {
      setPublishingPollId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post(authEndpoints.logout);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      window.location.href = "/login";
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7f8]">
      <header className="sticky top-0 z-10 border-b border-gray-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <PulseLogo />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-[12px] font-medium text-gray-600 shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 sm:px-4 sm:text-[13px]"
            >
              Logout
            </button>
            <ProfileControl />
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-6">
        <section className="grid grid-cols-1 gap-4 sm:gap-6 xl:min-h-[50vh] xl:grid-cols-2">
          <div className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)] xl:h-[50vh]">
            <CreatePoll onPollCreated={() => fetchMyPolls(false)} />
          </div>

          <div className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)] xl:h-[50vh]">
            <MyPollsCard
              polls={polls}
              selectedPollId={selectedPollId}
              loading={pollsLoading}
              error={pollsError}
              onSelectPoll={(poll) => setSelectedPollId(poll.pollId)}
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-[24px] border border-gray-200 bg-white p-0 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
          {analyticsLoading && (
            <div className="px-6 py-5 text-[13px] text-gray-500">
              Loading analytics...
            </div>
          )}

          {!analyticsLoading && analyticsError && (
            <div className="px-6 py-5 text-[13px] text-red-500">
              {analyticsError}
            </div>
          )}

          {!analyticsLoading && !analyticsError && analytics && (
            <PollAnalytics
              data={analytics}
              onPublish={(pollId) => void handlePublishPoll(pollId)}
              publishing={publishingPollId === analytics.pollId}
            />
          )}

          {!analyticsLoading && !analyticsError && !analytics && (
            <div className="px-6 py-5 text-[13px] text-gray-500">
              Select a poll to view analytics.
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
