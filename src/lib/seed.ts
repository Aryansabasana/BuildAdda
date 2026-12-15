import { connectDB } from "./db";
import { hashPassword } from "./auth";
import { User } from "@/models/User";
import { Hackathon } from "@/models/Hackathon";
import { Sponsor } from "@/models/Sponsor";
import { Team } from "@/models/Team";
import { TeamMember } from "@/models/TeamMember";
import { Registration } from "@/models/Registration";
import { Submission } from "@/models/Submission";
import { JudgeAssignment } from "@/models/JudgeAssignment";
import { Evaluation } from "@/models/Evaluation";
import { Notification } from "@/models/Notification";
import { Certificate } from "@/models/Certificate";
import { Category, EventReport, PlatformSetting } from "@/models/PlatformMeta";

let seedPromise: Promise<void> | null = null;

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export async function ensureSeeded(): Promise<void> {
  await connectDB();
  if (seedPromise) {
    await seedPromise;
    return;
  }

  const completed = await PlatformSetting.findOne({ key: "global" }).lean();
  if (completed) return;

  seedPromise = runSeed().finally(() => {
    seedPromise = null;
  });
  await seedPromise;
}

async function runSeed(): Promise<void> {
  const completed = await PlatformSetting.findOne({ key: "global" }).lean();
  if (completed) return;

  // Clean up any partial state from an interrupted seed run
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    await Promise.all([
      User.deleteMany({}),
      Hackathon.deleteMany({}),
      Sponsor.deleteMany({}),
      Team.deleteMany({}),
      TeamMember.deleteMany({}),
      Registration.deleteMany({}),
      Submission.deleteMany({}),
      JudgeAssignment.deleteMany({}),
      Evaluation.deleteMany({}),
      Notification.deleteMany({}),
      Certificate.deleteMany({}),
      Category.deleteMany({}),
      EventReport.deleteMany({}),
    ]);
  }

  const passwordHash = await hashPassword("Hackora123!");

  // 1. Users
  const [admin, org1, org2, builder, alex, priya] = await User.create([
    {
      name: "Aarav Mehta",
      email: "admin@hackora.dev",
      passwordHash,
      role: "admin",
      emailVerified: true,
      profileCompleted: true,
      title: "Platform Operations Lead",
      organization: "HACKORA",
      bio: "Overseeing hackathon verification, ecosystem governance, and platform integrity.",
      skills: ["Governance", "Infrastructure", "Security"],
    },
    {
      name: "Maya Lin",
      email: "organizer@hackora.dev",
      passwordHash,
      role: "organizer",
      emailVerified: true,
      profileCompleted: true,
      title: "VP of Developer Ecosystem",
      organization: "Foundry Systems",
      bio: "Designing technical sprints and developer programs for distributed AI and cloud infrastructure.",
      skills: ["Developer Relations", "Distributed Systems", "Event Ops"],
      githubUrl: "https://github.com/foundry-systems",
    },
    {
      name: "David Okafor",
      email: "organizer2@hackora.dev",
      passwordHash,
      role: "organizer",
      emailVerified: true,
      profileCompleted: true,
      title: "Program Director",
      organization: "OpenGrid Foundation",
      bio: "Funding open civic telemetry, energy grid optimization, and climate software initiatives.",
      skills: ["Climate Tech", "Open Data", "Policy"],
    },
    {
      name: "Elena Vance",
      email: "builder@hackora.dev",
      passwordHash,
      role: "participant",
      emailVerified: true,
      profileCompleted: true,
      title: "Systems & Full-Stack Engineer",
      organization: "MIT CSAIL",
      bio: "Building deterministic developer tools, edge runtimes, and collaborative software.",
      skills: ["TypeScript", "Next.js", "Rust", "MongoDB", "WebAssembly"],
      githubUrl: "https://github.com/elenavance",
      portfolioUrl: "https://elenavance.dev",
    },
    {
      name: "Alex Chen",
      email: "alex@hackora.dev",
      passwordHash,
      role: "participant",
      emailVerified: true,
      profileCompleted: true,
      title: "Product Designer & Frontend Engineer",
      organization: "Waterloo Design Lab",
      bio: "Focused on editorial interfaces, data visualization, and design systems.",
      skills: ["React", "Design Systems", "Figma", "TypeScript"],
      githubUrl: "https://github.com/alexchen-ui",
    },
    {
      name: "Priya Sharma",
      email: "priya@hackora.dev",
      passwordHash,
      role: "participant",
      emailVerified: true,
      profileCompleted: true,
      title: "Staff Machine Learning Architect",
      organization: "VectorScale AI",
      bio: "Evaluating autonomous agent architectures, retrieval pipelines, and reproducible benchmarks.",
      skills: ["Python", "PyTorch", "Agents", "Evaluation"],
      githubUrl: "https://github.com/priyasharma-ml",
    },
  ]);

  // 2. Categories
  await Category.create([
    {
      name: "AI & Agents",
      slug: "ai-agents",
      description: "Autonomous workflows, reasoning systems, and applied multimodal intelligence.",
      featured: true,
      sortOrder: 1,
    },
    {
      name: "Developer Infrastructure",
      slug: "developer-infrastructure",
      description: "Compilers, observability, sandboxes, local-first databases, and CI tooling.",
      featured: true,
      sortOrder: 2,
    },
    {
      name: "Climate & Civic Tech",
      slug: "climate-civic-tech",
      description: "Open telemetry, energy grid modeling, and resilient public-sector tools.",
      featured: true,
      sortOrder: 3,
    },
    {
      name: "Fintech & Cryptography",
      slug: "fintech-cryptography",
      description: "Programmable settlement, zero-knowledge verification, and compliance rails.",
      featured: true,
      sortOrder: 4,
    },
    {
      name: "Design Systems & HCI",
      slug: "design-systems-hci",
      description: "Spatial interfaces, accessibility-first tooling, and human-computer interaction.",
      featured: true,
      sortOrder: 5,
    },
    {
      name: "Hardware & Edge IoT",
      slug: "hardware-edge-iot",
      description: "Embedded telemetry, robotics firmware, and low-power sensor networks.",
      featured: false,
      sortOrder: 6,
    },
  ]);

  // 3. Hackathons
  const hackathons = await Hackathon.create([
    {
      title: "Foundry Autonomous Systems Sprint",
      slug: "foundry-autonomous-systems-sprint",
      tagline: "48 hours to engineer deterministic agentic workflows, sandboxes, and evaluation suites.",
      description:
        "Foundry Autonomous Systems Sprint convenes systems engineers, ML researchers, and interface designers to build production-grade multi-agent software. Rather than toy chat wrappers, teams focus on verifiable tool execution, deterministic replay, structured observability, and clean human-in-the-loop controls.",
      bannerUrl: "/banners/ai-monolith.svg",
      organizerId: org1._id,
      organizerName: "Foundry Systems",
      status: "approved",
      mode: "hybrid",
      location: "San Francisco & Remote",
      difficulty: "advanced",
      categories: ["AI & Agents", "Developer Infrastructure"],
      technologies: ["TypeScript", "Python", "Next.js", "MongoDB", "Docker"],
      prizePool: "$50,000",
      prizePoolAmount: 50000,
      registrationDeadline: daysFromNow(12),
      startDate: daysFromNow(15),
      endDate: daysFromNow(17),
      minTeamSize: 1,
      maxTeamSize: 4,
      eligibility: "Open to university students, independent builders, and working engineers globally.",
      rules: [
        "All source code and architecture documentation must be committed during the sprint window.",
        "Teams may consist of 1 to 4 members; cross-university and remote collaborations are encouraged.",
        "Open-source libraries and pretrained foundation models are permitted with proper attribution.",
        "Every finalist submission must include a reproducible repository and live or recorded walkthrough.",
      ],
      tracks: [
        {
          name: "Track 01 — Deterministic Agent Runtimes",
          description: "Build fault-tolerant execution loops with replayable state and strict sandboxing.",
          prize: "$20,000",
        },
        {
          name: "Track 02 — Evaluation & Observability",
          description: "Create trace visualizers, regression harnesses, and latency/cost attribution tools.",
          prize: "$15,000",
        },
        {
          name: "Track 03 — Human-Agent Interfaces",
          description: "Design editorial, high-trust UIs for reviewing, pausing, and steering autonomous tasks.",
          prize: "$15,000",
        },
      ],
      schedule: [
        { time: "Day 01 · 09:00 UTC", title: "Opening Keynotes & Problem Briefings", description: "Track leads present benchmark datasets and evaluation rubrics." },
        { time: "Day 01 · 11:00 UTC", title: "Hacking Begins & Team Lock", description: "Final team rosters confirmed via HACKORA invite codes." },
        { time: "Day 02 · 14:00 UTC", title: "Architecture Office Hours", description: "1-on-1 mentorship reviews with principal engineers." },
        { time: "Day 03 · 16:00 UTC", title: "Code Freeze & Submission Cutoff", description: "Repositories, live URLs, and 3-minute walkthroughs due." },
        { time: "Day 03 · 19:00 UTC", title: "Live Demo Finals & Awards", description: "Top 8 teams present live to the judging panel." },
      ],
      problemStatements: [
        {
          code: "PS-01",
          title: "Zero-Trust Tool Sandbox for Code-Generating Agents",
          summary: "Design a capability-scoped execution broker that isolates filesystem, network, and secret access per tool invocation.",
          track: "Track 01 — Deterministic Agent Runtimes",
        },
        {
          code: "PS-02",
          title: "Diff-First Trace Debugger for Multi-Agent Handoffs",
          summary: "Visualize branching agent transcripts, token budgets, and state mutations as a navigable timeline.",
          track: "Track 02 — Evaluation & Observability",
        },
        {
          code: "PS-03",
          title: "Approval-Gated Financial & Ops Copilot",
          summary: "Build an editorial workflow interface where high-impact actions pause cleanly for human verification.",
          track: "Track 03 — Human-Agent Interfaces",
        },
      ],
      judgingCriteria: [
        { name: "Technical Implementation", description: "Code architecture, reliability, and engineering depth.", weight: 30, maxScore: 10 },
        { name: "Innovation", description: "Originality of approach and non-obvious problem framing.", weight: 25, maxScore: 10 },
        { name: "User Experience", description: "Clarity, speed, and restraint of the user interface.", weight: 20, maxScore: 10 },
        { name: "Problem Solving & Impact", description: "Real-world utility and measurable value.", weight: 15, maxScore: 10 },
        { name: "Presentation", description: "Clarity of demo, documentation, and live pitch.", weight: 10, maxScore: 10 },
      ],
      mentors: [
        { name: "Priya Sharma", role: "Staff ML Architect", organization: "VectorScale AI" },
        { name: "Julian Mercer", role: "Principal Runtime Engineer", organization: "Foundry Systems" },
        { name: "Sora Takahashi", role: "Design Director", organization: "Atelier North" },
      ],
      faqs: [
        {
          question: "Can I participate individually before joining a team?",
          answer: "Yes. Register individually first, then create or join a team via a HACKORA invite code anytime before the team lock deadline.",
        },
        {
          question: "Do we retain IP ownership of our project?",
          answer: "Yes. Builders retain 100% ownership of all intellectual property created during the event.",
        },
      ],
      featured: true,
      resultsPublished: false,
      registrationsCount: 142,
      viewsCount: 1890,
    },
    {
      title: "OpenGrid Climate Telemetry Challenge",
      slug: "opengrid-climate-telemetry-challenge",
      tagline: "Open-source forecasting, microgrid balancing, and civic environmental diagnostics.",
      description:
        "OpenGrid brings together software engineers, data scientists, and urban planners to build open tools for municipal energy resilience, real-time air quality telemetry, and flood-response routing.",
      bannerUrl: "/banners/climate-vector.svg",
      organizerId: org2._id,
      organizerName: "OpenGrid Foundation",
      status: "approved",
      mode: "online",
      location: "Global / Remote",
      difficulty: "intermediate",
      categories: ["Climate & Civic Tech", "AI & Agents"],
      technologies: ["Python", "TypeScript", "React", "PostgreSQL", "TensorFlow"],
      prizePool: "$25,000",
      prizePoolAmount: 25000,
      registrationDeadline: daysFromNow(19),
      startDate: daysFromNow(22),
      endDate: daysFromNow(24),
      minTeamSize: 2,
      maxTeamSize: 5,
      eligibility: "Open worldwide to students, researchers, and civic technologists.",
      rules: [
        "All winning submissions must release core modeling code under an OSI-approved license.",
        "Datasets used must be publicly verifiable or properly cited.",
      ],
      tracks: [
        { name: "Grid Load Forecasting", description: "Predict peak demand spikes across regional substations.", prize: "$12,000" },
        { name: "Civic Resilience Dashboards", description: "Accessible real-time alerts for local municipalities.", prize: "$13,000" },
      ],
      schedule: [
        { time: "Day 01 · 13:00 UTC", title: "Telemetry API Walkthrough", description: "Access live synthetic substation and weather feeds." },
        { time: "Day 02 · 18:00 UTC", title: "Midpoint Mentorship Check-in", description: "Data validation and UX review." },
        { time: "Day 03 · 20:00 UTC", title: "Final Submissions & Judging", description: "Upload demo video and technical deck." },
      ],
      problemStatements: [
        { code: "OG-01", title: "Sub-Hourly Solar & Wind Dispatch Balancer", summary: "Minimize curtailment using lightweight time-series forecasting.", track: "Grid Load Forecasting" },
        { code: "OG-02", title: "Low-Bandwidth Municipal Outage Map", summary: "Offline-resilient civic status portal usable on 2G mobile connections.", track: "Civic Resilience Dashboards" },
      ],
      judgingCriteria: [
        { name: "Problem Solving & Impact", description: "Measurable climate or civic utility.", weight: 35, maxScore: 10 },
        { name: "Technical Implementation", description: "Data rigor and system stability.", weight: 30, maxScore: 10 },
        { name: "User Experience", description: "Clarity for non-technical operators.", weight: 20, maxScore: 10 },
        { name: "Presentation", description: "Storytelling and reproducibility.", weight: 15, maxScore: 10 },
      ],
      mentors: [
        { name: "David Okafor", role: "Program Director", organization: "OpenGrid Foundation" },
        { name: "Dr. Hannah Lindqvist", role: "Grid Systems Researcher", organization: "ETH Energy Lab" },
      ],
      faqs: [
        { question: "Is hardware required?", answer: "No. Historical and live simulated sensor feeds are provided at kickoff." },
      ],
      featured: true,
      resultsPublished: false,
      registrationsCount: 98,
      viewsCount: 1240,
    },
    {
      title: "Kernel & Compiler Builders Weekend",
      slug: "kernel-compiler-builders-weekend",
      tagline: "Student-friendly systems sprint for compilers, local-first engines, and developer CLIs.",
      description:
        "A focused 36-hour weekend designed for first-time systems builders and seasoned toolmakers alike. Ship a CLI, miniature database engine, static analyzer, or editor plugin from scratch.",
      bannerUrl: "/banners/systems-grid.svg",
      organizerId: org1._id,
      organizerName: "Foundry Systems",
      status: "approved",
      mode: "offline",
      location: "Boston, MA",
      difficulty: "beginner",
      categories: ["Developer Infrastructure", "Design Systems & HCI"],
      technologies: ["Rust", "Go", "TypeScript", "WebAssembly"],
      prizePool: "$12,000",
      prizePoolAmount: 12000,
      registrationDeadline: daysFromNow(4),
      startDate: daysFromNow(7),
      endDate: daysFromNow(9),
      minTeamSize: 1,
      maxTeamSize: 3,
      eligibility: "University students and early-career builders.",
      rules: [
        "Solo builders and teams up to 3 are welcome.",
        "Starter templates allowed only if documented in your README.",
      ],
      tracks: [
        { name: "Developer CLI & DX", description: "Terminal workflows that feel instant.", prize: "$6,000" },
        { name: "Local-First Storage", description: "CRDTs, SQLite/Wasm tools, and sync engines.", prize: "$6,000" },
      ],
      schedule: [
        { time: "Sat · 09:00 EST", title: "Doors Open & Espresso", description: "Badge check-in and team matching." },
        { time: "Sun · 17:00 EST", title: "Science-Fair Expo", description: "Live laptop demos to peers and judges." },
      ],
      problemStatements: [
        { code: "KC-01", title: "Zero-Config Project Scaffolder with AST Checks", summary: "Analyze repository conventions and generate type-safe boilerplate.", track: "Developer CLI & DX" },
      ],
      judgingCriteria: [
        { name: "Technical Implementation", description: "Clean systems engineering.", weight: 40, maxScore: 10 },
        { name: "Innovation", description: "Creative developer workflow.", weight: 30, maxScore: 10 },
        { name: "User Experience", description: "Ergonomics and documentation.", weight: 30, maxScore: 10 },
      ],
      mentors: [{ name: "Elena Vance", role: "Systems Mentor", organization: "MIT CSAIL" }],
      faqs: [{ question: "Are meals provided?", answer: "Yes, all meals and overnight workspace access are covered." }],
      featured: true,
      resultsPublished: false,
      registrationsCount: 74,
      viewsCount: 920,
    },
    {
      title: "Zero-Knowledge & Settlement Protocol Jam",
      slug: "zero-knowledge-settlement-jam",
      tagline: "Privacy-preserving identity proofs, verifiable credentials, and programmable treasury.",
      description:
        "Explore applied cryptography, verifiable digital credentials, and high-throughput financial rails with institutional mentors.",
      bannerUrl: "/banners/fintech-blueprint.svg",
      organizerId: org1._id,
      organizerName: "Foundry Systems",
      status: "approved",
      mode: "online",
      location: "Global / Remote",
      difficulty: "advanced",
      categories: ["Fintech & Cryptography"],
      technologies: ["Rust", "TypeScript", "Solidity", "Next.js"],
      prizePool: "$40,000",
      prizePoolAmount: 40000,
      registrationDeadline: daysFromNow(28),
      startDate: daysFromNow(32),
      endDate: daysFromNow(35),
      minTeamSize: 1,
      maxTeamSize: 4,
      eligibility: "Open to cryptographers, full-stack engineers, and security researchers.",
      rules: ["Include a threat model in your submission README."],
      tracks: [
        { name: "Verifiable Credentials", description: "Selective disclosure identity proofs.", prize: "$20,000" },
        { name: "Programmable Treasury", description: "Automated compliance & invoicing rails.", prize: "$20,000" },
      ],
      schedule: [
        { time: "Day 01 · 15:00 UTC", title: "Protocol Briefing", description: "Circuit benchmarks and SDK walkthrough." },
        { time: "Day 04 · 18:00 UTC", title: "Demo & Security Review", description: "Final presentation." },
      ],
      problemStatements: [
        { code: "ZK-01", title: "Privacy-Preserving Academic & Hackathon Credentialing", summary: "Prove award status without exposing sensitive personal metadata.", track: "Verifiable Credentials" },
      ],
      judgingCriteria: [
        { name: "Technical Implementation", description: "Cryptographic soundness.", weight: 40, maxScore: 10 },
        { name: "Innovation", description: "Novel application.", weight: 30, maxScore: 10 },
        { name: "User Experience", description: "Key management simplicity.", weight: 30, maxScore: 10 },
      ],
      mentors: [],
      faqs: [],
      featured: false,
      resultsPublished: false,
      registrationsCount: 53,
      viewsCount: 680,
    },
    {
      title: "HACKORA Autumn Buildathon 2026",
      slug: "hackora-autumn-buildathon-2026",
      tagline: "Our flagship seasonal sprint — archived with verified winners, scores, and credentials.",
      description:
        "Over 200 engineering teams competed across AI infrastructure, civic data systems, and editorial developer tools. Explore the evaluated leaderboard, winning architectures, and verified certificates.",
      bannerUrl: "/banners/systems-grid.svg",
      organizerId: org1._id,
      organizerName: "Foundry Systems",
      status: "completed",
      mode: "hybrid",
      location: "New York & Remote",
      difficulty: "intermediate",
      categories: ["AI & Agents", "Developer Infrastructure", "Design Systems & HCI"],
      technologies: ["Next.js", "TypeScript", "Python", "MongoDB", "Rust"],
      prizePool: "$35,000",
      prizePoolAmount: 35000,
      registrationDeadline: daysFromNow(-45),
      startDate: daysFromNow(-40),
      endDate: daysFromNow(-38),
      minTeamSize: 1,
      maxTeamSize: 4,
      eligibility: "Open worldwide.",
      rules: ["Code must be open for verification during judging."],
      tracks: [
        { name: "Infrastructure & Tooling", description: "Developer platforms and runtimes.", prize: "$20,000" },
        { name: "Applied Intelligence", description: "Production AI workflows.", prize: "$15,000" },
      ],
      schedule: [
        { time: "Completed", title: "Results Published & Certified", description: "All evaluations finalized and certificates issued." },
      ],
      problemStatements: [
        { code: "AB-01", title: "Autonomous Incident Triage & Root-Cause Graph", summary: "Correlate logs, deployments, and traces into deterministic runbooks.", track: "Infrastructure & Tooling" },
      ],
      judgingCriteria: [
        { name: "Innovation", description: "Original problem framing.", weight: 25, maxScore: 10 },
        { name: "Technical Implementation", description: "Architecture and execution.", weight: 30, maxScore: 10 },
        { name: "User Experience", description: "Design clarity.", weight: 25, maxScore: 10 },
        { name: "Impact", description: "Real-world usefulness.", weight: 20, maxScore: 10 },
      ],
      mentors: [{ name: "Priya Sharma", role: "Lead Judge", organization: "VectorScale AI" }],
      faqs: [],
      featured: false,
      resultsPublished: true,
      registrationsCount: 214,
      viewsCount: 4120,
    },
    {
      title: "Edge Robotics & Embedded Firmware Cup",
      slug: "edge-robotics-embedded-firmware-cup",
      tagline: "Real-time SLAM, deterministic motor control, and low-latency telemetry dashboards.",
      description:
        "Submitted by OpenGrid Foundation for platform review. Teams build autonomous navigation stacks and fleet monitoring tools.",
      bannerUrl: "/banners/ai-monolith.svg",
      organizerId: org2._id,
      organizerName: "OpenGrid Foundation",
      status: "pending_approval",
      mode: "offline",
      location: "Austin, TX",
      difficulty: "advanced",
      categories: ["Hardware & Edge IoT"],
      technologies: ["Rust", "Python", "C++"],
      prizePool: "$18,000",
      prizePoolAmount: 18000,
      registrationDeadline: daysFromNow(30),
      startDate: daysFromNow(35),
      endDate: daysFromNow(37),
      minTeamSize: 2,
      maxTeamSize: 4,
      eligibility: "Engineering students and robotics researchers.",
      rules: ["Safety kill-switch required on all hardware rigs."],
      tracks: [{ name: "Autonomous Navigation", description: "On-device vision & path planning.", prize: "$18,000" }],
      schedule: [{ time: "Day 01", title: "Hardware Bench Inspection", description: "RF and battery check." }],
      problemStatements: [],
      judgingCriteria: [
        { name: "Technical Implementation", description: "Control loop stability.", weight: 50, maxScore: 10 },
        { name: "Innovation", description: "Sensor fusion creativity.", weight: 50, maxScore: 10 },
      ],
      mentors: [],
      faqs: [],
      featured: false,
      resultsPublished: false,
      registrationsCount: 0,
      viewsCount: 42,
    },
  ]);

  const [sprint, openGrid, compilerWeekend, _zkJam, autumnBuildathon] = hackathons;
  void _zkJam;

  // 4. Sponsors
  await Sponsor.create([
    {
      hackathonId: sprint._id,
      name: "Foundry Cloud",
      tier: "Title",
      websiteUrl: "https://example.com",
      description: "Dedicated sandbox compute credits for all participating teams.",
    },
    {
      hackathonId: sprint._id,
      name: "VectorScale DB",
      tier: "Platinum",
      websiteUrl: "https://example.com",
      description: "Managed vector & document storage tiers for finalist projects.",
    },
    {
      hackathonId: openGrid._id,
      name: "OpenGrid Foundation",
      tier: "Title",
      websiteUrl: "https://example.com",
      description: "Civic climate telemetry grants and open research fellowships.",
    },
    {
      hackathonId: autumnBuildathon._id,
      name: "Foundry Cloud",
      tier: "Title",
      websiteUrl: "https://example.com",
      description: "Flagship infrastructure partner.",
    },
  ]);

  // 5. Teams & TeamMembers & Registrations
  const [teamAlpha, teamArchive1, teamArchive2, teamArchive3] = await Team.create([
    {
      hackathonId: sprint._id,
      name: "Monolith Labs",
      inviteCode: "HKR-MNL842",
      leaderId: builder._id,
      maxSize: 4,
      track: "Track 01 — Deterministic Agent Runtimes",
      lookingForMembers: true,
    },
    {
      hackathonId: autumnBuildathon._id,
      name: "Tracewright",
      inviteCode: "HKR-TRW101",
      leaderId: builder._id,
      maxSize: 4,
      track: "Infrastructure & Tooling",
      lookingForMembers: false,
    },
    {
      hackathonId: autumnBuildathon._id,
      name: "Gridline Studio",
      inviteCode: "HKR-GRD202",
      leaderId: alex._id,
      maxSize: 4,
      track: "Applied Intelligence",
      lookingForMembers: false,
    },
    {
      hackathonId: autumnBuildathon._id,
      name: "Lattice Ops",
      inviteCode: "HKR-LTC303",
      leaderId: priya._id,
      maxSize: 4,
      track: "Infrastructure & Tooling",
      lookingForMembers: false,
    },
  ]);

  await TeamMember.create([
    { teamId: teamAlpha._id, hackathonId: sprint._id, userId: builder._id, role: "leader", contributionRole: "Systems Architecture" },
    { teamId: teamAlpha._id, hackathonId: sprint._id, userId: alex._id, role: "member", contributionRole: "Design & Frontend" },
    { teamId: teamArchive1._id, hackathonId: autumnBuildathon._id, userId: builder._id, role: "leader", contributionRole: "Core Runtime" },
    { teamId: teamArchive1._id, hackathonId: autumnBuildathon._id, userId: alex._id, role: "member", contributionRole: "Editorial UI" },
    { teamId: teamArchive2._id, hackathonId: autumnBuildathon._id, userId: alex._id, role: "leader", contributionRole: "Design Systems" },
    { teamId: teamArchive3._id, hackathonId: autumnBuildathon._id, userId: priya._id, role: "leader", contributionRole: "Evaluation Engine" },
  ]);

  await Registration.create([
    {
      hackathonId: sprint._id,
      userId: builder._id,
      teamId: teamAlpha._id,
      participationType: "team",
      status: "confirmed",
      trackPreference: "Track 01 — Deterministic Agent Runtimes",
      experienceLevel: "Advanced",
      motivation: "Building a capability-scoped sandbox for autonomous code runners.",
    },
    {
      hackathonId: sprint._id,
      userId: alex._id,
      teamId: teamAlpha._id,
      participationType: "team",
      status: "confirmed",
      trackPreference: "Track 01 — Deterministic Agent Runtimes",
      experienceLevel: "Intermediate",
    },
    {
      hackathonId: openGrid._id,
      userId: builder._id,
      participationType: "individual",
      status: "confirmed",
      trackPreference: "Grid Load Forecasting",
      experienceLevel: "Advanced",
    },
    {
      hackathonId: compilerWeekend._id,
      userId: alex._id,
      participationType: "individual",
      status: "confirmed",
      trackPreference: "Developer CLI & DX",
      experienceLevel: "Beginner",
    },
    {
      hackathonId: autumnBuildathon._id,
      userId: builder._id,
      teamId: teamArchive1._id,
      participationType: "team",
      status: "confirmed",
      trackPreference: "Infrastructure & Tooling",
      experienceLevel: "Advanced",
    },
  ]);

  // 6. Submissions (for active sprint + completed autumnBuildathon winners)
  const [subActive, subWinner1, subWinner2, subWinner3] = await Submission.create([
    {
      hackathonId: sprint._id,
      teamId: teamAlpha._id,
      userId: builder._id,
      projectName: "Vellum Sandbox",
      tagline: "Capability-scoped micro-sandbox broker with deterministic filesystem snapshots.",
      description:
        "Vellum intercepts tool calls from autonomous coding agents, executes filesystem and shell operations inside copy-on-write workspaces, and emits a signed audit log for every state transition.",
      problemStatementCode: "PS-01",
      track: "Track 01 — Deterministic Agent Runtimes",
      githubUrl: "https://github.com/elenavance/vellum-sandbox",
      liveUrl: "https://vellum-demo.hackora.dev",
      demoVideoUrl: "https://vimeo.com/example-vellum",
      presentationUrl: "https://docs.hackora.dev/vellum-deck.pdf",
      technologies: ["TypeScript", "Rust", "Next.js", "MongoDB"],
      memberContributions: [
        { memberName: "Elena Vance", role: "Systems Lead", contribution: "Designed snapshot broker and policy engine." },
        { memberName: "Alex Chen", role: "Product Engineer", contribution: "Built live trace inspection timeline." },
      ],
      status: "under_review",
      averageScore: 0,
      featuredWinner: false,
      submittedAt: daysFromNow(-1),
    },
    {
      hackathonId: autumnBuildathon._id,
      teamId: teamArchive1._id,
      userId: builder._id,
      projectName: "Tracewright",
      tagline: "Deterministic incident triage correlating git diffs, OpenTelemetry traces, and deploy logs.",
      description:
        "Tracewright ingests distributed OTel spans and git commit graphs to pinpoint the exact deployment delta behind production latency regressions in under 4 seconds.",
      problemStatementCode: "AB-01",
      track: "Infrastructure & Tooling",
      githubUrl: "https://github.com/elenavance/tracewright",
      liveUrl: "https://tracewright.dev",
      demoVideoUrl: "https://vimeo.com/example-tracewright",
      presentationUrl: "https://docs.hackora.dev/tracewright.pdf",
      technologies: ["TypeScript", "Next.js", "Rust", "OpenTelemetry"],
      memberContributions: [
        { memberName: "Elena Vance", role: "Systems Architect", contribution: "Span correlation graph engine." },
        { memberName: "Alex Chen", role: "Design Engineer", contribution: "Minimal editorial flamegraph UI." },
      ],
      status: "evaluated",
      averageScore: 94.5,
      rank: 1,
      awardTitle: "1st Place Overall",
      featuredWinner: true,
      submittedAt: daysFromNow(-38),
    },
    {
      hackathonId: autumnBuildathon._id,
      teamId: teamArchive2._id,
      userId: alex._id,
      projectName: "Verge CAD Diff",
      tagline: "Semantic visual diffing and accessibility auditing for component design tokens.",
      description:
        "Automatically detects contrast regressions, spacing drift, and breaking token mutations across pull requests before UI ships.",
      track: "Applied Intelligence",
      githubUrl: "https://github.com/alexchen-ui/verge-diff",
      liveUrl: "https://verge-diff.dev",
      technologies: ["React", "TypeScript", "Playwright", "Tailwind CSS"],
      memberContributions: [
        { memberName: "Alex Chen", role: "Creator", contribution: "AST token analyzer and visual diff engine." },
      ],
      status: "evaluated",
      averageScore: 91.0,
      rank: 2,
      awardTitle: "2nd Place Overall",
      featuredWinner: true,
      submittedAt: daysFromNow(-38),
    },
    {
      hackathonId: autumnBuildathon._id,
      teamId: teamArchive3._id,
      userId: priya._id,
      projectName: "Lattice Eval",
      tagline: "Reproducible rubric scoring and hallucination stress-testing for enterprise RAG pipelines.",
      description:
        "Runs calibrated adversarial test suites against retrieval pipelines and exports cryptographic benchmark attestation reports.",
      track: "Infrastructure & Tooling",
      githubUrl: "https://github.com/priyasharma-ml/lattice-eval",
      liveUrl: "https://lattice-eval.dev",
      technologies: ["Python", "PyTorch", "FastAPI", "MongoDB"],
      memberContributions: [
        { memberName: "Priya Sharma", role: "ML Lead", contribution: "Calibration metrics and adversarial harness." },
      ],
      status: "evaluated",
      averageScore: 88.5,
      rank: 3,
      awardTitle: "3rd Place Overall",
      featuredWinner: true,
      submittedAt: daysFromNow(-38),
    },
  ]);

  // 7. Judge Assignments & Evaluations
  await JudgeAssignment.create([
    {
      hackathonId: sprint._id,
      userId: priya._id,
      title: "Staff ML Architect",
      organization: "VectorScale AI",
      specialty: "Autonomous Workflows & Safety",
      assignedSubmissionIds: [subActive._id],
    },
    {
      hackathonId: autumnBuildathon._id,
      userId: priya._id,
      title: "Lead Technical Judge",
      organization: "VectorScale AI",
      specialty: "Systems & Evaluation",
      assignedSubmissionIds: [subWinner1._id, subWinner2._id],
    },
  ]);

  await Evaluation.create([
    {
      hackathonId: autumnBuildathon._id,
      submissionId: subWinner1._id,
      judgeId: priya._id,
      scores: [
        { criterionName: "Innovation", score: 9.5, maxScore: 10, weight: 25 },
        { criterionName: "Technical Implementation", score: 9.8, maxScore: 10, weight: 30 },
        { criterionName: "User Experience", score: 9.2, maxScore: 10, weight: 25 },
        { criterionName: "Impact", score: 9.2, maxScore: 10, weight: 20 },
      ],
      totalWeightedScore: 94.5,
      feedback: "Exceptional deterministic span correlation and ultra-clean editorial trace UI. Ready for production deployment.",
      recommendation: "strong_winner",
    },
    {
      hackathonId: autumnBuildathon._id,
      submissionId: subWinner2._id,
      judgeId: priya._id,
      scores: [
        { criterionName: "Innovation", score: 9.0, maxScore: 10, weight: 25 },
        { criterionName: "Technical Implementation", score: 9.0, maxScore: 10, weight: 30 },
        { criterionName: "User Experience", score: 9.5, maxScore: 10, weight: 25 },
        { criterionName: "Impact", score: 8.8, maxScore: 10, weight: 20 },
      ],
      totalWeightedScore: 91.0,
      feedback: "Razor-sharp UX and immediate utility for frontend design systems teams.",
      recommendation: "finalist",
    },
  ]);

  // 8. Certificates
  await Certificate.create([
    {
      certificateId: "HKR-2026-9A14-001",
      hackathonId: autumnBuildathon._id,
      userId: builder._id,
      teamId: teamArchive1._id,
      recipientName: "Elena Vance",
      hackathonTitle: "HACKORA Autumn Buildathon 2026",
      organizerName: "Foundry Systems",
      type: "winner",
      awardTitle: "1st Place Overall",
      projectName: "Tracewright",
      issuedAt: daysFromNow(-35),
      verified: true,
    },
    {
      certificateId: "HKR-2026-9A14-002",
      hackathonId: autumnBuildathon._id,
      userId: alex._id,
      teamId: teamArchive1._id,
      recipientName: "Alex Chen",
      hackathonTitle: "HACKORA Autumn Buildathon 2026",
      organizerName: "Foundry Systems",
      type: "winner",
      awardTitle: "1st Place Overall",
      projectName: "Tracewright",
      issuedAt: daysFromNow(-35),
      verified: true,
    },
    {
      certificateId: "HKR-2026-4C81-003",
      hackathonId: autumnBuildathon._id,
      userId: priya._id,
      teamId: teamArchive3._id,
      recipientName: "Priya Sharma",
      hackathonTitle: "HACKORA Autumn Buildathon 2026",
      organizerName: "Foundry Systems",
      type: "winner",
      awardTitle: "3rd Place Overall",
      projectName: "Lattice Eval",
      issuedAt: daysFromNow(-35),
      verified: true,
    },
  ]);

  // 9. Notifications
  await Notification.create([
    {
      userId: builder._id,
      hackathonId: sprint._id,
      title: "Team Roster Confirmed",
      message: "Your team Monolith Labs (HKR-MNL842) is registered for Foundry Autonomous Systems Sprint.",
      type: "team",
      read: false,
      link: "/dashboard",
    },
    {
      userId: builder._id,
      hackathonId: autumnBuildathon._id,
      title: "Certificate Issued — 1st Place Overall",
      message: "Your verified certificate HKR-2026-9A14-001 for Tracewright is now ready to download.",
      type: "result",
      read: false,
      link: "/verify/HKR-2026-9A14-001",
    },
    {
      userId: priya._id,
      hackathonId: sprint._id,
      title: "Judge Assignment Active",
      message: "You have been assigned 1 submission to review in Foundry Autonomous Systems Sprint.",
      type: "system",
      read: false,
      link: "/judge",
    },
  ]);

  // 10. Sample Event Report for Admin Queue
  await EventReport.create({
    hackathonId: compilerWeekend._id,
    reporterId: alex._id,
    reason: "Clarify venue accessibility entrance",
    details: "Requested step-free entrance instructions on the Boston venue schedule.",
    status: "open",
  });

  // 11. Sentinel PlatformSetting marks seed completed
  await PlatformSetting.create({
    key: "global",
    platformName: "HACKORA",
    tagline: "Where builders become innovators.",
    requireHackathonApproval: true,
    allowPublicRegistration: true,
    maintenanceMode: false,
    supportEmail: "ops@hackora.dev",
  });
}
