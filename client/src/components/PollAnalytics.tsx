import { useEffect, useRef } from "react";
import Highcharts from "highcharts";

type AnalyticsOption = {
  optionId: string;
  text: string;
  count: number;
};

type AnalyticsQuestion = {
  questionId: string;
  questionText: string;
  required: boolean;
  totalAnswers: number;
  options: AnalyticsOption[];
};

export type AnalyticsData = {
  pollId: string;
  title: string;
  typeOfRespondents?: "anonymous" | "authenticated";
  isPublished: boolean;
  totalResponses: number;
  questions: AnalyticsQuestion[];
};

const COLORS = ["#14b8a6", "#0d9488", "#2dd4bf", "#5eead4"];

function QuestionChart({ question }: { question: AnalyticsQuestion }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const maxValue = Math.max(0, ...question.options.map(o => o.count));

    const chart = Highcharts.chart(ref.current, {
      chart: {
        type: "bar",
        height: 180, // 🔥 compact UI (important improvement)
        backgroundColor: "transparent",
        style: { fontFamily: "Inter, sans-serif" },
      },

      title: { text: undefined },

      xAxis: {
        type: "category",
        lineWidth: 0,
        tickWidth: 0,
        labels: {
          style: {
            fontSize: "12px",
            color: "#374151",
            fontWeight: "500",
          },
        },
      },

      yAxis: {
        title: { text: undefined },
        max: maxValue + 5,
        gridLineColor: "#f3f4f6",
        labels: { enabled: false }, // 🔥 cleaner look
      },

      legend: { enabled: false },

      tooltip: {
        backgroundColor: "#111827",
        borderRadius: 8,
        style: { color: "#fff" },
        formatter: function () {
          const pct = question.totalAnswers > 0
            ? Math.round((this.y as number / question.totalAnswers) * 100)
            : 0;
          return `<b>${this.key}</b><br/>Votes: <b>${this.y}</b> (${pct}%)`;
        },
      },

      plotOptions: {
        bar: {
          pointWidth: 26,
          borderRadius: 6,
          colorByPoint: true,
          dataLabels: {
            enabled: true,
            style: {
              textOutline: "none",
              fontWeight: "600",
              fontSize: "11px",
            },
          },
        },
      },

      series: [
        {
          type: "bar",
          data: question.options.map((opt) => ({
            name: opt.text,
            y: opt.count,
            color:
              opt.count === maxValue
                ? "#0f766e" // 🔥 highlight winner
                : undefined,
          })),
        },
      ],

      colors: COLORS,
      credits: { enabled: false },
    });

    return () => chart.destroy();
  }, [question]);

  return <div ref={ref} className="w-full" />;
}

// ── MAIN COMPONENT ─────────────────────────────────────
export default function PollAnalytics({
  data,
  onPublish,
  publishing = false,
}: {
  data: AnalyticsData;
  onPublish?: (pollId: string) => void;
  publishing?: boolean;
}) {
  return (
    <div className="w-full rounded-2xl bg-white">

      {/* HEADER */}
      <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <h2 className="text-[16px] font-bold text-gray-900">
            {data.title}
          </h2>
          <p className="text-[12px] text-gray-400">
            Total Responses: {data.totalResponses}
          </p>
        </div>

        {!data.isPublished && onPublish ? (
          <button
            type="button"
            onClick={() => onPublish?.(data.pollId)}
            disabled={publishing}
            className="w-full rounded-xl bg-gray-900 px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-gray-300 sm:w-auto"
          >
            {publishing ? "Publishing..." : "Publish Results"}
          </button>
        ) : data.isPublished ? (
          <span className="inline-flex w-fit rounded-xl bg-teal-600 px-3 py-1.5 text-[12px] font-semibold text-white">
            Published
          </span>
        ) : (
          <span className="inline-flex w-fit rounded-xl bg-gray-100 px-3 py-1.5 text-[12px] font-semibold text-gray-500">
            Results
          </span>
        )}
      </div>

      {/* QUESTIONS */}
      <div className="flex flex-col divide-y divide-gray-100">

        {data.questions.length === 0 && (
          <div className="px-4 py-6 text-[13px] text-gray-500 sm:px-6">
            No questions found for this poll.
          </div>
        )}

        {data.questions.map((q) => {
          const winner = [...q.options].sort((a, b) => b.count - a.count)[0];

          return (
            <div key={q.questionId} className="px-4 py-4 sm:px-6">

              {/* QUESTION HEADER */}
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-gray-900">
                    {q.questionText}
                  </p>

                  {/* 🔥 SIMPLE INSIGHT (IMPORTANT IMPROVEMENT) */}
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {q.totalAnswers} responses · Top choice:{" "}
                    <span className="text-teal-600 font-medium">
                      {winner?.text ?? "No responses yet"}
                    </span>
                  </p>
                </div>

                {!q.required && (
                  <span className="text-[10px] text-gray-400 sm:text-right">Optional</span>
                )}
              </div>

              {/* CHART */}
              <QuestionChart question={q} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
