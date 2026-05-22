import type {
  AppState,
  Assignment,
  Client,
  Invoice,
  Job,
  PayrollLine,
  PayrollRun,
  TimeEntry,
  Worker,
} from "./types";
import { computeBillRate } from "./billRate";

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

const FIRST = [
  "Marcus", "Tony", "Jose", "Brian", "Kevin", "Daniel", "Mike", "Carlos",
  "Steve", "Ray", "Anthony", "Luis", "Patrick", "Sean", "Jamal", "Derek",
  "Ed", "Frank", "Joe", "Nick", "Will", "Andre", "Chris", "Pete",
];
const LAST = [
  "Murphy", "Reyes", "OConnell", "Thompson", "Pham", "Garcia", "Walker",
  "Sullivan", "Patel", "Nguyen", "Russo", "Brown", "Castro", "Diaz",
  "Higgins", "Park", "Quinn", "Silva", "Lopez", "Foster", "Hayes",
];
const TRADES: Worker["trade"][] = [
  "Sheet Metal", "Sheet Metal", "Sheet Metal", "HVAC", "HVAC", "HVAC",
  "Electrical", "Plumbing", "General Labor", "Welding", "Carpentry",
];
const LEVELS: Worker["experienceLevel"][] = ["Apprentice", "Journeyman", "Journeyman", "Lead", "Foreman"];
const STATES: Worker["state"][] = ["MA", "NH", "ME", "CT", "RI", "VT"];
const CITIES: Record<Worker["state"], string[]> = {
  MA: ["Boston", "Worcester", "Lowell", "Springfield", "Cambridge", "Lynn"],
  NH: ["Manchester", "Nashua", "Concord", "Portsmouth"],
  ME: ["Portland", "Bangor", "Lewiston"],
  CT: ["Hartford", "New Haven", "Stamford", "Bridgeport"],
  RI: ["Providence", "Warwick", "Cranston"],
  VT: ["Burlington", "Rutland"],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function rng(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function makeWorker(i: number): Worker {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 7) % LAST.length];
  const trade = TRADES[i % TRADES.length];
  const level = LEVELS[Math.floor(rng(0, LEVELS.length))];
  const state = STATES[Math.floor(rng(0, STATES.length))];
  const city = pick(CITIES[state]);
  const years = Math.round(rng(1, 18));
  const { low, high } = { low: 22, high: 42 };
  const wage = Math.round((low + Math.random() * (high - low)) * 100) / 100;
  const showUp = Math.round(rng(78, 100));
  const rating = Math.round(rng(3.6, 5) * 10) / 10;
  const status: Worker["status"] =
    i < 3 ? "applicant" : i < 6 ? "screening" : i < 9 ? "i9-pending" : i < 38 ? "ready" : "assigned";
  return {
    id: `w_${(i + 1).toString().padStart(3, "0")}`,
    firstName: first,
    lastName: last,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@protrade.io`,
    phone: `(${Math.floor(rng(200, 999))}) ${Math.floor(rng(100, 999))}-${Math.floor(rng(1000, 9999))}`,
    city,
    state,
    trade,
    experienceLevel: level,
    yearsExperience: years,
    certifications: [
      {
        id: uid("cert"),
        kind: "OSHA 10",
        expiresOn: daysAgo(-360),
        fileName: "osha10.pdf",
        ocrConfidence: Math.round(rng(82, 99)),
      },
      ...(trade === "HVAC"
        ? [
            {
              id: uid("cert"),
              kind: "EPA 608" as const,
              expiresOn: daysAgo(-720),
              fileName: "epa608.pdf",
              ocrConfidence: Math.round(rng(85, 99)),
            },
          ]
        : []),
    ],
    references: [],
    payRate: wage,
    status,
    rating,
    showUpRate: showUp,
    certifiedPro: showUp >= 96 && rating >= 4.6,
    i9Status: i < 6 ? "pending" : "approved",
    i9Confidence: Math.round(rng(80, 99)),
    i9DocList: Math.random() > 0.5 ? "A" : "B+C",
    ssnLast4: String(Math.floor(rng(1000, 9999))),
    bankLinked: i >= 6,
    handbookAck: i >= 6,
    safetyVideoDone: i >= 6,
    skillsBasicScore: Math.round(rng(70, 100)),
    skillsAdvancedScore: Math.random() > 0.5 ? Math.round(rng(60, 95)) : undefined,
    policyAck: i >= 6,
    availability: {
      weekdays: [false, true, true, true, true, true, false],
    },
    referralCode: `${first.slice(0, 2).toUpperCase()}${(i + 1).toString().padStart(3, "0")}`,
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  };
}

const COMPANIES = [
  "Northeast Mechanical", "Bay State HVAC", "Granite Fabricators",
  "Atlas Metal Works", "Pioneer Sheet Metal", "Coastal Air Solutions",
  "Liberty Mechanical", "Capital Ductworks", "Harbor Contracting",
  "Summit Industrial",
];

function makeClient(i: number): Client {
  const state = STATES[i % STATES.length];
  return {
    id: `c_${(i + 1).toString().padStart(3, "0")}`,
    companyName: COMPANIES[i % COMPANIES.length],
    contactName: `${pick(FIRST)} ${pick(LAST)}`,
    email: `ops@${COMPANIES[i % COMPANIES.length].toLowerCase().replace(/\s+/g, "")}.com`,
    phone: `(${Math.floor(rng(200, 999))}) ${Math.floor(rng(100, 999))}-${Math.floor(rng(1000, 9999))}`,
    city: pick(CITIES[state]),
    state,
    type: i % 5 === 0 ? "GC" : "Subcontractor",
    paymentMethods: ["Check", "ACH", "Wire"],
    onboardedAt: new Date(Date.now() - (60 + i * 20) * 86400000).toISOString(),
    documentsSigned: true,
    insuranceOnFile: true,
  };
}

const JOB_TITLES: Record<Worker["trade"], string[]> = {
  HVAC: ["Rooftop unit install", "Chiller retrofit", "Ductwork rework"],
  "Sheet Metal": ["Spiral duct install", "Fabrication shop support", "Field install crew"],
  Electrical: ["Panel install", "Rough electrical"],
  Plumbing: ["Risers install", "Domestic water rough"],
  "General Labor": ["Site cleanup crew", "Material handling"],
  Welding: ["Stainless tig welding"],
  Carpentry: ["Metal stud framing"],
};

function makeJob(i: number, clients: Client[]): Job {
  const client = clients[i % clients.length];
  const trade = TRADES[i % TRADES.length];
  const level = LEVELS[Math.floor(rng(1, LEVELS.length))];
  const startOffset = i < 3 ? -7 : i < 7 ? 0 : 4;
  const start = new Date();
  start.setDate(start.getDate() + startOffset);
  const headcount = 1 + Math.floor(rng(0, 6));
  const status: Job["status"] =
    i < 3 ? "in-progress" : i < 6 ? "filled" : i < 8 ? "dispatching" : "open";
  const billRate = computeBillRate(trade, level, client.state, 4);
  return {
    id: `j_${(i + 1).toString().padStart(3, "0")}`,
    clientId: client.id,
    title: pick(JOB_TITLES[trade]),
    address: `${Math.floor(rng(10, 999))} ${pick(["Industrial", "Commerce", "Main", "Liberty", "Pioneer"])} ${pick(["Way", "St", "Blvd", "Dr"])}`,
    city: client.city,
    state: client.state,
    trade,
    experienceLevel: level,
    headcount,
    startDate: isoDate(start),
    startTime: pick(["06:00", "06:30", "07:00", "07:30", "08:00"]),
    estDurationDays: pick([5, 10, 14, 21, 45, 90]),
    supervisorName: `${pick(FIRST)} ${pick(LAST)}`,
    supervisorPhone: `(${Math.floor(rng(200, 999))}) ${Math.floor(rng(100, 999))}-${Math.floor(rng(1000, 9999))}`,
    requirements: {
      osha: pick(["10", "30", "10"]),
      gasPiping: trade === "HVAC" && Math.random() > 0.7,
      minYears: pick([2, 3, 5]),
      backgroundCheck: Math.random() > 0.6,
    },
    billRate,
    status,
    createdAt: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
  };
}

export function buildSeed(): AppState {
  const workers: Worker[] = Array.from({ length: 48 }, (_, i) => makeWorker(i));
  const clients: Client[] = Array.from({ length: 8 }, (_, i) => makeClient(i));
  const jobs: Job[] = Array.from({ length: 10 }, (_, i) => makeJob(i, clients));

  // Star a few as favorites for first client
  workers.slice(10, 14).forEach((w) => (w.favorite = true));

  // Assignments — only active/filled jobs get assignments
  const assignments: Assignment[] = [];
  jobs.forEach((j) => {
    if (j.status === "in-progress" || j.status === "filled") {
      const eligible = workers.filter(
        (w) => w.trade === j.trade && (w.status === "ready" || w.status === "assigned")
      );
      const picks = eligible.slice(0, j.headcount);
      picks.forEach((w) => {
        w.status = "assigned";
        assignments.push({
          id: uid("a"),
          jobId: j.id,
          workerId: w.id,
          state: "accepted" as const,
          invitedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
          respondedAt: new Date(Date.now() - 5 * 86400000 + 3 * 60000).toISOString(),
          matchScore: Math.round(rng(7, 10)),
        });
      });
    }
    if (j.status === "dispatching") {
      const eligible = workers.filter((w) => w.trade === j.trade && w.status === "ready");
      eligible.slice(0, 3).forEach((w) => {
        assignments.push({
          id: uid("a"),
          jobId: j.id,
          workerId: w.id,
          state: "invited" as const,
          invitedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
          matchScore: Math.round(rng(6, 10)),
        });
      });
    }
  });

  // Time entries: generate last week + this week for assigned workers
  const timeEntries: TimeEntry[] = [];
  const activeJobs = jobs.filter((j) => j.status === "in-progress" || j.status === "filled");
  for (const j of activeJobs) {
    const wIds = assignments.filter((a) => a.jobId === j.id && a.state === "accepted").map((a) => a.workerId);
    for (const wid of wIds) {
      for (let d = 1; d <= 5; d++) {
        const dt = new Date();
        dt.setDate(dt.getDate() - (7 + (5 - d))); // last week
        timeEntries.push({
          id: uid("t"),
          jobId: j.id,
          workerId: wid,
          date: isoDate(dt),
          clockIn: "07:00",
          clockOut: "15:30",
          hours: 8,
          perDiem: 45,
          status: "paid",
          foremanApprovedAt: new Date().toISOString(),
          foremanName: j.supervisorName,
        });
      }
      // this week mon-thu submitted
      for (let d = 1; d <= 4; d++) {
        const dt = new Date();
        // jump to last monday + (d-1)
        const day = dt.getDay();
        const monday = new Date(dt);
        monday.setDate(dt.getDate() - ((day + 6) % 7));
        monday.setDate(monday.getDate() + (d - 1));
        timeEntries.push({
          id: uid("t"),
          jobId: j.id,
          workerId: wid,
          date: isoDate(monday),
          clockIn: "07:00",
          clockOut: "15:30",
          hours: 8,
          perDiem: 45,
          status: d < 4 ? "foreman-approved" : "submitted",
          foremanApprovedAt: d < 4 ? new Date().toISOString() : undefined,
          foremanName: j.supervisorName,
        });
      }
    }
  }

  // Past invoices
  const invoices: Invoice[] = [];
  const lastWeekEnd = (() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return isoDate(d);
  })();
  const twoWeeksAgoEnd = (() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() - 7);
    return isoDate(d);
  })();
  let invN = 1042;
  activeJobs.forEach((j) => {
    const lines = timeEntries.filter((t) => t.jobId === j.id && t.status === "paid");
    if (lines.length === 0) return;
    const hrs = lines.reduce((s, l) => s + l.hours, 0);
    const amt = Math.round(hrs * j.billRate * 100) / 100;
    invoices.push({
      id: uid("inv"),
      number: `INV-${invN++}`,
      jobId: j.id,
      clientId: j.clientId,
      weekEnding: lastWeekEnd,
      hours: hrs,
      amount: amt,
      status: "paid",
      sentAt: new Date(Date.now() - 9 * 86400000).toISOString(),
      paidAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    });
    invoices.push({
      id: uid("inv"),
      number: `INV-${invN++}`,
      jobId: j.id,
      clientId: j.clientId,
      weekEnding: twoWeeksAgoEnd,
      hours: hrs * 1.1,
      amount: Math.round(hrs * 1.1 * j.billRate * 100) / 100,
      status: "paid",
      sentAt: new Date(Date.now() - 16 * 86400000).toISOString(),
      paidAt: new Date(Date.now() - 9 * 86400000).toISOString(),
    });
  });

  // Open payroll run for this week
  const thisWeekEnd = (() => {
    const d = new Date();
    d.setDate(d.getDate() + (5 - d.getDay()));
    return isoDate(d);
  })();
  const payrollLines: PayrollLine[] = [];
  let totalGross = 0;
  let totalBilled = 0;
  const runId = uid("run");
  activeJobs.forEach((j) => {
    const wIds = assignments.filter((a) => a.jobId === j.id && a.state === "accepted").map((a) => a.workerId);
    wIds.forEach((wid) => {
      const w = workers.find((w) => w.id === wid)!;
      const hours = timeEntries
        .filter((t) => t.jobId === j.id && t.workerId === wid && (t.status === "foreman-approved" || t.status === "submitted"))
        .reduce((s, t) => s + t.hours, 0);
      if (hours === 0) return;
      const perDiem = 45 * 4;
      const billRate = j.billRate;
      const gross = Math.round(hours * w.payRate * 100) / 100 + perDiem;
      const billed = Math.round(hours * billRate * 100) / 100 + Math.round(perDiem * 1.2);
      totalGross += gross;
      totalBilled += billed;
      payrollLines.push({
        id: uid("pl"),
        runId,
        workerId: wid,
        jobId: j.id,
        hours,
        payRate: w.payRate,
        billRate,
        perDiem,
        travelStipend: 0,
        incentive: 0,
        gross,
        billed,
        margin: Math.round((billed - gross) * 100) / 100,
      });
    });
  });
  const payrollRuns: PayrollRun[] = [
    {
      id: runId,
      weekEnding: thisWeekEnd,
      status: "review",
      totalGross,
      totalBilled,
      margin: Math.round((totalBilled - totalGross) * 100) / 100,
    },
  ];

  // Messages / threads
  const threads = [
    {
      id: "th_001",
      jobId: jobs[0].id,
      clientId: jobs[0].clientId,
      subject: `Re: ${jobs[0].title} — staffing question`,
      participants: ["contractor" as const, "admin" as const],
      lastUpdated: new Date(Date.now() - 4 * 3600000).toISOString(),
    },
  ];
  const messages = [
    {
      id: uid("m"),
      threadId: "th_001",
      fromRole: "contractor" as const,
      fromName: clients[0].contactName,
      body: "Hey — need 2 more sheet metal guys at the same site next Monday. Same shift.",
      createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
      action: { kind: "request-more" as const, payload: { headcount: 2 } },
    },
    {
      id: uid("m"),
      threadId: "th_001",
      fromRole: "admin" as const,
      fromName: "Ed (ProTrade)",
      body: "On it. I'll send you 2 picks within the hour for your approval before invites go out.",
      createdAt: new Date(Date.now() - 3.5 * 3600000).toISOString(),
    },
  ];

  // Notifications
  const notifications = [
    {
      id: uid("n"),
      forRole: "tradesperson" as const,
      forUserId: workers.find((w) => w.status === "ready")?.id,
      title: "New job invite",
      body: `${jobs[7].title} — ${jobs[7].city}, ${jobs[7].state}`,
      createdAt: new Date().toISOString(),
      read: false,
      link: "/worker/invites",
    },
  ];

  return {
    workers,
    clients,
    jobs,
    assignments,
    timeEntries,
    invoices,
    payrollRuns,
    payrollLines,
    messages,
    threads,
    documents: [],
    recruiterCalls: [],
    notifications,
    currentRole: "admin",
    currentWorkerId: workers.find((w) => w.status === "ready")?.id,
    currentClientId: clients[0].id,
  };
}
