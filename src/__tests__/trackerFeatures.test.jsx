import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApplicationModal } from "../components/ApplicationModal";
import { upcomingItems } from "../components/DashboardView";
import { useData } from "../context/DataContext";
import { applicationsToCsv, csvCell } from "../lib/csv";
import { applicationSchema } from "../schemas/application";
import { addDaysISO, fromDateTimeInput, isHttpUrl, todayISO, toDateTimeInput } from "../lib/dates";

vi.mock("../context/DataContext", () => ({ useData: vi.fn() }));

const DAY = 24 * 60 * 60 * 1000;

const app = (over = {}) => ({
    id: "a1",
    company_name: "Northwind Labs",
    role_title: "Frontend Developer",
    channel: "linkedin",
    source_detail: "",
    work_model: null,
    job_type: null,
    monthly_salary: null,
    date_applied: "2026-11-01",
    current_status: "applied",
    resume_version: "",
    notes: "",
    job_url: "",
    apply_by: null,
    interview_at: null,
    contact_name: "",
    contact_email: "",
    status_events: [{ id: "e1", status: "applied", occurred_at: "2026-11-01T00:00:00Z", notes: "" }],
    reminders: [],
    ...over,
});

const base = {
    company_name: "Acme",
    role_title: "Dev",
    channel: "email",
    source_detail: "",
    date_applied: todayISO(),
    resume_version: "",
    notes: "",
};

afterEach(() => vi.clearAllMocks());

describe("application schema: new fields", () => {
    it("accepts empty optional fields and turns blanks into null", () => {
        const r = applicationSchema.safeParse({ ...base, job_url: "", apply_by: "", interview_at: "", contact_name: "", contact_email: "" });
        expect(r.success).toBe(true);
        expect(r.data.apply_by).toBeNull();
        expect(r.data.interview_at).toBeNull();
    });

    it("only accepts http(s) job links", () => {
        for (const bad of ["javascript:alert(1)", "ftp://x.example", "not a link"]) {
            expect(applicationSchema.safeParse({ ...base, job_url: bad }).success).toBe(false);
        }
        expect(applicationSchema.safeParse({ ...base, job_url: "https://jobs.example.com/1" }).success).toBe(true);
    });

    it("validates the contact email and sends interview time as an ISO instant", () => {
        expect(applicationSchema.safeParse({ ...base, contact_email: "nope" }).success).toBe(false);
        const r = applicationSchema.safeParse({ ...base, interview_at: "2026-12-20T14:30" });
        expect(r.data.interview_at).toBe(new Date(2026, 11, 20, 14, 30).toISOString());
    });

    it("round-trips datetime-local values", () => {
        const iso = fromDateTimeInput("2026-12-20T14:30");
        expect(toDateTimeInput(iso)).toBe("2026-12-20T14:30");
        expect(isHttpUrl("data:text/html,hi")).toBe(false);
    });
});

describe("CSV export", () => {
    it("neutralises formulas and quotes every cell", () => {
        expect(csvCell("=HYPERLINK(\"x\")")).toBe('"\'=HYPERLINK(""x"")"');
        expect(csvCell("+1")).toBe("\"'+1\"");
        expect(csvCell("-2")).toBe("\"'-2\"");
        expect(csvCell("@me")).toBe("\"'@me\"");
        expect(csvCell("Plain, text")).toBe('"Plain, text"');
        expect(csvCell(null)).toBe('""');
    });

    it("has a BOM, a header and one row per application", () => {
        const csv = applicationsToCsv([app({ notes: "line 1\nline 2", contact_name: "Kofi" })]);
        expect(csv.charCodeAt(0)).toBe(0xfeff);
        const lines = csv.slice(1).split("\r\n");
        expect(lines[0]).toContain('"Company","Role","Status"');
        expect(csv).toContain('"Northwind Labs","Frontend Developer","Applied"');
        expect(csv).toContain('"line 1\nline 2"');
        expect(csv).toContain('"Kofi"');
        expect(csv).toContain('"Applied 2026-11-01"');
    });
});

describe("dashboard: coming up", () => {
    const now = Date.now();

    it("lists interviews, reminders due and adverts closing, soonest first", () => {
        const a = app({ interview_at: new Date(now + 2 * DAY).toISOString() });
        const b = app({ id: "b", company_name: "Contoso", apply_by: addDaysISO(5) });
        const c = app({ id: "c", interview_at: new Date(now + 30 * DAY).toISOString() }); // too far
        const reminders = [
            { id: "r1", application: "b", remind_at: new Date(now - DAY).toISOString(), message: "Chase", is_done: false },
            { id: "r2", application: "b", remind_at: new Date(now + DAY).toISOString(), message: "Done one", is_done: true },
        ];
        const items = upcomingItems([a, b, c], reminders, now);
        expect(items.map((i) => i.kind)).toEqual(["reminder", "interview", "closing"]);
        expect(items[0].overdue).toBe(true);
    });

    it("ignores closing dates of applications that are already finished", () => {
        const done = app({ current_status: "rejected", apply_by: addDaysISO(2) });
        expect(upcomingItems([done], [], now)).toEqual([]);
    });
});

describe("application modal", () => {
    const data = (over = {}) => ({
        applications: [],
        addApplication: vi.fn(),
        editApplication: vi.fn(),
        removeApplication: vi.fn(),
        changeStatus: vi.fn().mockResolvedValue({}),
        addReminder: vi.fn().mockResolvedValue({}),
        editReminder: vi.fn(),
        removeReminder: vi.fn(),
        ...over,
    });

    it("warns about an application at the same company while adding", async () => {
        const user = userEvent.setup();
        useData.mockReturnValue(data({ applications: [app()] }));
        render(<ApplicationModal isOpen onClose={vi.fn()} applicationToEdit={null} />);
        await user.type(screen.getByPlaceholderText("e.g. Vodafone Ghana"), "  northwind labs ");
        expect(screen.getByText(/You already track an application at Northwind Labs/)).toBeInTheDocument();
        expect(screen.getByText(/Frontend Developer \(Applied/)).toBeInTheDocument();
    });

    it("sends the chosen date with a status change", async () => {
        const user = userEvent.setup();
        const d = data();
        useData.mockReturnValue(d);
        render(<ApplicationModal isOpen onClose={vi.fn()} applicationToEdit={app()} />);
        const dateInput = screen.getByLabelText("Date of the change");
        await user.clear(dateInput);
        await user.type(dateInput, "2026-11-20");
        await user.click(screen.getByRole("button", { name: "Interview" }));
        expect(d.changeStatus).toHaveBeenCalledWith("a1", "interview", "", "2026-11-20");
    });

    it("adds a reminder for 09:00 on the chosen day", async () => {
        const user = userEvent.setup();
        const d = data();
        useData.mockReturnValue(d);
        render(<ApplicationModal isOpen onClose={vi.fn()} applicationToEdit={app()} />);
        const day = screen.getByLabelText("Remind me on");
        await user.clear(day);
        await user.type(day, addDaysISO(4));
        await user.type(screen.getByLabelText("About"), "Send thank-you note");
        await user.click(screen.getByRole("button", { name: "Add reminder" }));
        const [y, m, dd] = addDaysISO(4).split("-").map(Number);
        expect(d.addReminder).toHaveBeenCalledWith({
            application: "a1",
            remind_at: new Date(y, m - 1, dd, 9).toISOString(),
            message: "Send thank-you note",
        });
    });

    it("shows the job advert only as a safe link and the contact as mailto", () => {
        useData.mockReturnValue(data());
        render(
            <ApplicationModal
                isOpen
                onClose={vi.fn()}
                applicationToEdit={app({ job_url: "https://jobs.example.com/9", contact_name: "Kofi", contact_email: "kofi@example.com" })}
            />
        );
        const link = screen.getByRole("link", { name: /jobs\.example\.com\/9/ });
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
        expect(screen.getByRole("link", { name: "kofi@example.com" })).toHaveAttribute("href", "mailto:kofi@example.com");
    });
});
