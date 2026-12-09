import React, { useMemo } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import { useData } from "../context/DataContext";
import { STATUS_LABELS } from "../types/api";
import { BarChart3, PieChart as PieIcon, TrendingUp } from "lucide-react";

// Chart fills come from the theme tokens, so both themes stay readable.
const STATUS_COLORS = {
    applied: "var(--primary)",
    oa: "var(--tertiary)",
    interview: "var(--secondary)",
    offer: "var(--success)",
    rejected: "var(--error)",
    withdrawn: "var(--outline)",
};

const tooltipStyle = {
    backgroundColor: "var(--surface-container-high)",
    borderRadius: 12,
    border: "1px solid var(--outline-variant)",
    color: "var(--on-surface)",
    fontSize: 13,
};

export const AnalyticsView = () => {
    const { analytics, isLoading } = useData();
    const channelPerformance = analytics?.channel_performance ?? [];
    const statusData = useMemo(() => {
        const statusBreakdown = analytics?.status_breakdown ?? {};
        return Object.entries(statusBreakdown).map(([status, count]) => ({
            name: STATUS_LABELS[status],
            value: count,
            status,
        }));
    }, [analytics]);

    if (isLoading && !analytics) {
        return (
            <div role="status" className="space-y-4">
                <span className="sr-only">Loading analytics…</span>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="skeleton h-24" />
                    ))}
                </div>
                <div className="grid lg:grid-cols-2 gap-4">
                    <div className="skeleton h-80" />
                    <div className="skeleton h-80" />
                </div>
            </div>
        );
    }

    if (!analytics || analytics.total_applications === 0) {
        return (
            <div className="card p-12 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-container text-on-primary-container grid place-items-center">
                    <BarChart3 className="w-7 h-7" aria-hidden="true" />
                </div>
                <h1 className="text-lg font-bold text-on-surface">No data to analyze yet</h1>
                <p className="text-sm text-on-surface-variant max-w-sm mx-auto">
                    Add your job applications and move them through your pipeline to reveal
                    response rates, status breakdowns, and channel insights.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="font-display text-(length:--text-title) font-extrabold text-on-surface">
                Analytics
            </h1>

            <section aria-label="Key numbers" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <MetricCard label="Total applications" value={analytics.total_applications} />
                <MetricCard
                    label="Avg. days to first response"
                    value={analytics.avg_days_to_first_response !== null ? `${analytics.avg_days_to_first_response}d` : "—"}
                />
                <MetricCard label="Stale applications" value={analytics.stale_count} accent="error" />
                <MetricCard label="Top converting channel" value={channelPerformance[0]?.label ?? "—"} small />
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <figure className="card p-5 sm:p-6 flex flex-col" aria-labelledby="status-chart-h">
                    <figcaption id="status-chart-h" className="flex items-center gap-2 mb-4 font-bold text-base text-on-surface">
                        <PieIcon className="w-4 h-4 text-accent" aria-hidden="true" />
                        <h2>Status breakdown</h2>
                    </figcaption>

                    <div inert className="chart-wrap">
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart accessibilityLayer={false}>
                                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} stroke="var(--surface-container-lowest)">
                                    {statusData.map((entry) => (
                                        <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={tooltipStyle} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Text alternative: also doubles as the visible legend */}
                    <table className="w-full mt-3 pt-3 border-t border-outline-variant text-sm">
                        <caption className="sr-only">Applications by status</caption>
                        <thead className="sr-only">
                            <tr>
                                <th scope="col">Status</th>
                                <th scope="col">Applications</th>
                            </tr>
                        </thead>
                        <tbody>
                            {statusData.map((entry) => (
                                <tr key={entry.status}>
                                    <th scope="row" className="text-start font-medium text-on-surface py-1.5">
                                        <span className="inline-flex items-center gap-2">
                                            <span aria-hidden="true" className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[entry.status] }} />
                                            {entry.name}
                                        </span>
                                    </th>
                                    <td className="text-end font-bold text-on-surface tabular-nums">{entry.value}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </figure>

                <figure className="card p-5 sm:p-6 flex flex-col" aria-labelledby="channel-chart-h">
                    <figcaption id="channel-chart-h" className="flex items-center gap-2 mb-4 font-bold text-base text-on-surface">
                        <TrendingUp className="w-4 h-4 text-secondary" aria-hidden="true" />
                        <h2>Response rate by channel</h2>
                    </figcaption>

                    <div inert className="chart-wrap">
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart accessibilityLayer={false} data={channelPerformance} layout="vertical" margin={{ left: 10, right: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--outline-variant)" />
                                <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12, fill: "var(--on-surface-variant)" }} />
                                <YAxis type="category" dataKey="label" width={96} tick={{ fontSize: 12, fill: "var(--on-surface-variant)" }} />
                                <Tooltip formatter={(v) => [`${v}%`, "Response rate"]} contentStyle={tooltipStyle} cursor={{ fill: "var(--surface-container)" }} />
                                <Bar dataKey="response_rate" fill="var(--primary)" radius={[0, 6, 6, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <p className="text-sm text-on-surface-variant text-center mt-3 pt-3 border-t border-outline-variant">
                        Share of applications where the employer replied: an assessment, interview, offer or rejection. Withdrawing yourself does not count.
                    </p>
                </figure>
            </div>

            <section className="card p-5 sm:p-6" aria-labelledby="channel-table-h">
                <h2 id="channel-table-h" className="font-bold text-base text-on-surface mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent" aria-hidden="true" /> Channel insights &amp; volume
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-72">
                        <caption className="sr-only">Applications logged and response rate for each channel</caption>
                        <thead>
                            <tr className="text-on-surface-variant text-start border-b border-outline-variant">
                                <th scope="col" className="text-start font-semibold py-2">Channel</th>
                                <th scope="col" className="text-end font-semibold py-2">Logged</th>
                                <th scope="col" className="text-end font-semibold py-2">Response rate</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant">
                            {channelPerformance.map((c) => (
                                <tr key={c.channel}>
                                    <th scope="row" className="text-start font-semibold text-on-surface py-3">{c.label}</th>
                                    <td className="text-end text-on-surface-variant tabular-nums">{c.total_applications}</td>
                                    <td className="text-end">
                                        <span className="badge bg-primary-container text-on-primary-container tabular-nums">{c.response_rate}%</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

const MetricCard = ({ label, value, accent = "primary", small }) => (
    <div className="card p-4 sm:p-5">
        <p
            className={`${small ? "text-lg sm:text-xl" : "font-display text-3xl sm:text-4xl"} font-extrabold tracking-tight truncate tabular-nums ${accent === "error" ? "text-error" : "text-on-surface"}`}
        >
            {value}
        </p>
        <p className="text-sm font-medium text-on-surface-variant mt-1">{label}</p>
    </div>
);
