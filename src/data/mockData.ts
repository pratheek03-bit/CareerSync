import {
  ActivityBarPoint,
  ActivityFeedItem,
  AdminAnalytics,
  AdminCandidateRecord,
  AdminEmployerRecord,
  AdminStats,
  AuditLogEntry,
  CandidateApplication,
  CandidateProfile,
  CandidateStats,
  Certificate,
  CertificateDispute,
  Course,
  EmployerApplicant,
  EmployerInternship,
  EmployerNotification,
  EmployerProfile,
  EmployerStats,
  Internship,
  ModerationReport,
  ResumeData,
  RoadmapPhase,
  ShortlistedCandidate,
  VerificationRequest,
} from '../types';

export const initialCandidateProfile: CandidateProfile = {
  id: 'cand-aarav-01',
  initials: 'AS',
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@gmail.com',
  college: 'IIT Bombay',
  branch: 'Computer Science & AI',
  graduationYear: '2026',
  targetRole: 'ML Systems & Inference Engineer',
  linkedinUrl: 'https://linkedin.com/in/aarav-sharma',
  githubUrl: 'https://github.com/aarav-dev',
  skills: ['Python', 'PyTorch', 'TypeScript', 'FastAPI'],
  learningSkills: ['CUDA', 'vLLM'],
  profileCompletion: 88,
  careerReadiness: 74,
  oneClickReady: true,
};

export const initialCandidateStats: CandidateStats = {
  totalApplications: 12,
  underReview: 5,
  shortlisted: 3,
  selected: 1,
  coursesDone: 4,
  verifiedCerts: 2,
};

export const candidateWeeklyActivity: ActivityBarPoint[] = [
  { day: 'Mon', percentage: 45, highlight: 'default' },
  { day: 'Tue', percentage: 65, highlight: 'default' },
  { day: 'Wed', percentage: 85, highlight: 'violet' },
  { day: 'Thu', percentage: 55, highlight: 'default' },
  { day: 'Fri', percentage: 92, highlight: 'primary' },
  { day: 'Sat', percentage: 40, highlight: 'default' },
  { day: 'Sun', percentage: 30, highlight: 'default' },
];

export const initialCandidateActivityFeed: ActivityFeedItem[] = [
  {
    id: 'act-1',
    title: 'Sarvam AI Labs · Shortlisted',
    subtitle: 'LLM Inference Intern · 2h ago',
    badgeText: 'Shortlisted',
    badgeTone: 'success',
  },
  {
    id: 'act-2',
    title: 'DeepLearning.AI Certificate',
    subtitle: 'Issuer signature verified · Yesterday',
    badgeText: 'Verified',
    badgeTone: 'success',
  },
  {
    id: 'act-3',
    title: 'KV-Cache Profiling Milestone',
    subtitle: 'Phase 1 completed · 2d ago',
    badgeText: 'Roadmap',
    badgeTone: 'violet',
  },
];

export const initialCourses: Course[] = [
  {
    id: 'course-1',
    title: 'Generative AI with Large Language Models',
    description:
      'Fine-tuning, LoRA, RLHF, and quantization strategies for real inference workloads.',
    provider: 'Coursera',
    difficulty: 'Intermediate',
    durationHours: 16,
    status: 'Enrolled',
    progressPercent: 70,
    url: '#course-coursera',
  },
  {
    id: 'course-2',
    title: 'GPU Architectures & CUDA Programming',
    description:
      'IIT Madras deep dive into warp scheduling, shared memory tiling, and kernel profiling.',
    provider: 'NPTEL',
    difficulty: 'Advanced',
    durationHours: 24,
    status: 'Enrolled',
    progressPercent: 45,
    url: '#course-nptel',
    skillGapTag: 'Skill Gap: CUDA Kernels',
  },
  {
    id: 'course-3',
    title: 'TinyML & Embedded Edge Inference',
    description: 'Deploy quantized neural networks onto ARM Cortex-M microcontrollers.',
    provider: 'edX',
    difficulty: 'Intermediate',
    durationHours: 12,
    status: 'Saved',
    url: '#course-edx',
  },
  {
    id: 'course-4',
    title: 'Full-Stack TypeScript & FastAPI Systems',
    description: 'Build production REST/WebSocket backends with Postgres, Redis, and Docker.',
    provider: 'freeCodeCamp',
    difficulty: 'Beginner',
    durationHours: 10,
    status: 'Completed',
    progressPercent: 100,
    url: '#course-fcc',
  },
];

export const initialRoadmapPhases: RoadmapPhase[] = [
  {
    id: 'phase-1',
    phaseLabel: 'Current Phase · Weeks 1–3',
    title: 'Transformer Internals & PyTorch Profiling',
    tasks: [
      { id: 'task-1', label: 'Implement Multi-Head Attention from scratch', completed: true },
      { id: 'task-2', label: 'Profile KV-Cache memory footprint', completed: true },
      { id: 'task-3', label: 'Benchmark INT8 vs FP16 throughput', completed: false },
    ],
    recommendedNote:
      'Build a streaming token server in FastAPI alongside NPTEL GPU Architectures.',
    estimatedHours: 18,
  },
];

export const initialInternships: Internship[] = [
  {
    id: 'int-1',
    title: 'LLM Inference Intern',
    company: 'Sarvam AI Labs',
    location: 'Bengaluru (Hybrid)',
    workMode: 'Hybrid',
    branch: 'AI/ML',
    stipend: '₹75,000/mo',
    stipendValue: 75000,
    duration: '6 Months',
    deadline: 'Dec 28',
    matchPercent: 96,
    skills: ['PyTorch', 'CUDA'],
    description:
      'Work directly with core infrastructure engineers on production latency optimization, KV-cache memory compression, and distributed serving.',
    applied: true,
    postedTimestamp: 1765200000000,
  },
  {
    id: 'int-2',
    title: 'Distributed Systems Intern',
    company: 'Razorpay Core',
    location: 'Remote',
    workMode: 'Remote',
    branch: 'Software',
    stipend: '₹60,000/mo',
    stipendValue: 60000,
    duration: '6 Months',
    deadline: 'Jan 05',
    matchPercent: 89,
    skills: ['Go', 'Kafka'],
    description:
      'Build fault-tolerant event pipelines, real-time idempotency guards, and observability hooks for high-throughput payment rails.',
    applied: false,
    postedTimestamp: 1765400000000,
  },
  {
    id: 'int-3',
    title: 'AI Systems Intern',
    company: 'Krutrim AI',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    branch: 'AI/ML',
    stipend: '₹65,000/mo',
    stipendValue: 65000,
    duration: '6 Months',
    deadline: 'Jan 12',
    matchPercent: 94,
    skills: ['PyTorch', 'FastAPI'],
    description:
      'Develop low-latency serving endpoints, automated evaluation suites, and multi-GPU inference benchmarks.',
    applied: false,
    postedTimestamp: 1765350000000,
  },
  {
    id: 'int-4',
    title: 'Edge Inference Firmware Intern',
    company: 'PixelCraft Robotics',
    location: 'Pune (On-site)',
    workMode: 'On-site',
    branch: 'Embedded',
    stipend: '₹45,000/mo',
    stipendValue: 45000,
    duration: '6 Months',
    deadline: 'Jan 20',
    matchPercent: 82,
    skills: ['C++', 'ONNX Runtime', 'RTOS'],
    description:
      'Optimize quantized vision models on ARM embedded SoCs with deterministic DMA memory allocation.',
    applied: false,
    postedTimestamp: 1765100000000,
  },
];

export const initialCandidateApplications: CandidateApplication[] = [
  {
    id: 'app-1',
    company: 'Sarvam AI Labs',
    internshipTitle: 'LLM Inference Intern',
    appliedDate: 'Dec 04, 2026',
    status: 'Interview',
    lastUpdated: '2 hours ago',
  },
  {
    id: 'app-2',
    company: 'Krutrim AI',
    internshipTitle: 'AI Systems Intern',
    appliedDate: 'Dec 01, 2026',
    status: 'Shortlisted',
    lastUpdated: '1 day ago',
  },
  {
    id: 'app-3',
    company: 'Postman',
    internshipTitle: 'API Platform Intern',
    appliedDate: 'Nov 24, 2026',
    status: 'Under Review',
    lastUpdated: '4 days ago',
  },
];

export const initialCertificates: Certificate[] = [
  {
    id: 'cert-1',
    issuer: 'DeepLearning.AI',
    platform: 'Coursera',
    title: 'Deep Learning Specialization',
    credentialId: 'CRSA-89241-DL',
    dateLabel: 'Issued Oct 14, 2026',
    status: 'Verified',
    verificationNote: 'QR Verified',
  },
  {
    id: 'cert-2',
    issuer: 'IIT Madras',
    platform: 'NPTEL',
    title: 'GPU Architectures & CUDA',
    credentialId: 'NPTEL26-CS94',
    dateLabel: 'Uploaded Dec 10, 2026',
    status: 'Review Required',
    verificationNote: 'Awaiting issuer check',
  },
];

export const initialResumeData: ResumeData = {
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@gmail.com',
  university: 'IIT Bombay',
  degreeLine: 'B.Tech CS & AI (2026)',
  summary:
    'Computer Science & AI undergraduate at IIT Bombay building low-latency LLM inference pipelines in PyTorch and FastAPI.',
  keyProject: 'TokenStream — Continuous-batching FastAPI inference server',
  template: 'Engineering Minimal (ATS)',
  skillsLine: 'Python, PyTorch, CUDA, TypeScript, FastAPI, Docker, Redis',
};

export const initialEmployerProfile: EmployerProfile = {
  id: 'emp-sarvam-01',
  name: 'Ananya Iyer',
  workEmail: 'hiring@sarvam.ai',
  companyName: 'Sarvam AI Labs',
  website: 'https://sarvam.ai',
  industry: 'AI & Foundation Models',
  companySize: '51–200',
  location: 'Bengaluru, India',
  description:
    'Building sovereign foundation models, low-latency voice pipelines, and open-weight inference infrastructure.',
  verified: true,
};

export const initialEmployerStats: EmployerStats = {
  activeInternships: 4,
  totalApplicants: 42,
  pendingReviews: 11,
  shortlisted: 8,
  selected: 3,
};

export const employerWeeklyActivity: ActivityBarPoint[] = [
  { day: 'Mon', percentage: 40, highlight: 'default' },
  { day: 'Tue', percentage: 60, highlight: 'default' },
  { day: 'Wed', percentage: 90, highlight: 'primary' },
  { day: 'Thu', percentage: 72, highlight: 'default' },
  { day: 'Fri', percentage: 82, highlight: 'violet' },
  { day: 'Sat', percentage: 35, highlight: 'default' },
  { day: 'Sun', percentage: 25, highlight: 'default' },
];

export const initialEmployerInternships: EmployerInternship[] = [
  {
    id: 'emp-int-1',
    title: 'LLM Inference Intern',
    targetBranch: 'AI/ML',
    stipend: '₹75,000/mo',
    durationAndMode: '6 Months · Hybrid (Bengaluru)',
    openingsAndGradYear: '2 Openings · 2026 / 2027',
    deadline: 'Dec 28, 2026',
    requiredSkills: ['Python', 'PyTorch', 'CUDA'],
    description:
      'Optimize token-level latency, batch scheduling, and quantized attention kernels in production.',
    status: 'Active',
    applicantsCount: 24,
  },
  {
    id: 'emp-int-2',
    title: 'AI Agent Runtime Intern',
    targetBranch: 'AI/ML',
    stipend: '₹70,000/mo',
    durationAndMode: '6 Months · Hybrid (Bengaluru)',
    openingsAndGradYear: '3 Openings · 2026 / 2027',
    deadline: 'Jan 15, 2027',
    requiredSkills: ['Python', 'PyTorch', 'FastAPI'],
    description:
      'Build low-latency tool-calling pipelines, evaluate multi-step agent reliability, and collaborate with core inference researchers. Includes PPO opportunity and GPU cluster credits.',
    status: 'Draft',
    applicantsCount: 0,
  },
];

export const initialEmployerApplicants: EmployerApplicant[] = [
  {
    id: 'appl-1',
    candidateName: 'Aarav Sharma',
    college: 'IIT Bombay',
    branch: 'Computer Science & AI',
    graduationYear: '2026',
    appliedRole: 'LLM Inference Intern',
    verifiedCertsCount: 2,
    status: 'New',
    skills: ['Python', 'PyTorch', 'FastAPI'],
    projectSummary: 'TokenStream FastAPI inference server · 2 Verified Certificates',
    appliedAt: '2 hours ago',
  },
  {
    id: 'appl-2',
    candidateName: 'Diya Kulkarni',
    college: 'NIT Surathkal',
    branch: 'Electronics & Embedded',
    graduationYear: '2026',
    appliedRole: 'Edge Inference Intern',
    verifiedCertsCount: 1,
    status: 'New',
    skills: ['C++', 'ONNX Runtime', 'CUDA'],
    projectSummary: 'Edge ONNX quantizer · 1 Verified Certificate',
    appliedAt: '5 hours ago',
  },
  {
    id: 'appl-3',
    candidateName: 'Rohan Verma',
    college: 'IIIT Hyderabad',
    branch: 'Computer Science',
    graduationYear: '2026',
    appliedRole: 'LLM Inference Intern',
    verifiedCertsCount: 2,
    status: 'Shortlisted',
    skills: ['Python', 'Triton', 'C++'],
    projectSummary: 'Custom Triton FlashAttention kernel · 2 Verified Certificates',
    appliedAt: 'Dec 08, 2026',
  },
];

export const initialShortlistedCandidates: ShortlistedCandidate[] = [
  {
    id: 'short-1',
    candidateName: 'Rohan Verma',
    roleTitle: 'LLM Inference Intern',
    shortlistedDate: 'Dec 08, 2026',
    interviewStage: 'Technical Round 1',
    interviewScheduled: false,
  },
];

export const initialEmployerNotifications: EmployerNotification[] = [
  {
    id: 'notif-1',
    title: 'New Application: Aarav Sharma',
    detail: 'Applied for LLM Inference Intern · 2 hours ago',
    timestamp: '2 hours ago',
  },
  {
    id: 'notif-2',
    title: 'Deadline Reminder',
    detail: 'LLM Inference Intern closes Dec 28, 2026',
    timestamp: '1 day ago',
  },
];

export const initialAdminStats: AdminStats = {
  registeredCandidates: 14820,
  totalEmployers: 412,
  verifiedEmployers: 368,
  pendingVerifications: 14,
  activeInternships: 629,
  totalApplications: 38490,
  reportedListings: 5,
  certDisputes: 9,
};

export const adminPlatformActivity: ActivityBarPoint[] = [
  { day: 'Mon', percentage: 52, highlight: 'default' },
  { day: 'Tue', percentage: 68, highlight: 'default' },
  { day: 'Wed', percentage: 88, highlight: 'violet' },
  { day: 'Thu', percentage: 74, highlight: 'default' },
  { day: 'Fri', percentage: 95, highlight: 'primary' },
  { day: 'Sat', percentage: 45, highlight: 'default' },
  { day: 'Sun', percentage: 38, highlight: 'default' },
];

export const initialAdminCandidates: AdminCandidateRecord[] = [
  {
    id: 'adm-cand-1',
    fullName: 'Aarav Sharma',
    college: 'IIT Bombay',
    graduationYear: '2026',
    status: 'Active',
    reportsCount: 0,
  },
  {
    id: 'adm-cand-2',
    fullName: 'Diya Kulkarni',
    college: 'NIT Surathkal',
    graduationYear: '2026',
    status: 'Active',
    reportsCount: 0,
  },
];

export const initialAdminEmployers: AdminEmployerRecord[] = [
  {
    id: 'adm-emp-1',
    companyName: 'Sarvam AI Labs',
    domain: 'sarvam.ai',
    verified: true,
    activeInternships: 4,
    status: 'Active',
  },
  {
    id: 'adm-emp-2',
    companyName: 'Krutrim AI',
    domain: 'olakrutrim.com',
    verified: true,
    activeInternships: 3,
    status: 'Active',
  },
];

export const initialVerificationRequests: VerificationRequest[] = [
  {
    id: 'ver-1',
    companyName: 'PixelCraft Robotics Pvt. Ltd.',
    email: 'ops@pixelcraft.io',
    website: 'https://pixelcraft.io',
    submittedDate: 'Dec 10, 2026',
    documents: 'MCA Incorporation PDF, Domain DNS TXT Match',
    status: 'Pending Review',
  },
];

export const initialModerationReports: ModerationReport[] = [
  {
    id: 'mod-1',
    internshipTitle: 'AI Data Annotation Intern (Reported)',
    employerName: 'QuickScale Media',
    reason: 'Suspected registration fee in external link',
    reportsCount: 3,
    status: 'Flagged',
  },
];

export const initialCertificateDisputes: CertificateDispute[] = [
  {
    id: 'disp-1',
    caseNumber: 'Case #CERT-409',
    courseTitle: 'NPTEL GPU Architectures',
    candidateName: 'Aarav Sharma',
    issuer: 'IIT Madras NPTEL',
    credentialId: 'NPTEL26-CS94',
    status: 'Evidence Review',
  },
];

export const initialAdminAnalytics: AdminAnalytics = {
  verificationApprovalRate: '89.3%',
  avgModerationSla: '3.4 hrs',
  monthlyActiveStudents: 11420,
};

export const initialAuditLogs: AuditLogEntry[] = [
  {
    id: 'log-1',
    action: 'EMPLOYER_VERIFIED',
    adminEmail: 'admin.kiran@careersync.io',
    target: 'Sarvam AI Labs',
    timestamp: 'Dec 11, 2026 09:14',
    outcome: 'Success',
  },
  {
    id: 'log-2',
    action: 'CERT_VERIFIED',
    adminEmail: 'admin.meera@careersync.io',
    target: 'CRSA-89241-DL',
    timestamp: 'Dec 10, 2026 17:40',
    outcome: 'Success',
  },
];
