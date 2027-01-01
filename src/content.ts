// Every word on the site lives here.

export const person = {
  name: 'Syam Vara Prasad Kundrapu',
  shortName: 'Syam Kundrapu',
  email: 'shyamprasad9985@gmail.com',
  linkedin: 'https://www.linkedin.com/in/syam-vara-prasad-kundrapu-775576306/',
  github: 'https://github.com/Shyam9985',
  // The PDF sits in public/. Set this to '' to hide every resume button.
  resume: '/Syam-Vara-Prasad-Kundrapu-Resume.pdf',
}

export const hero = {
  role: 'Full-Stack Developer',
  text: 'I engineer end-to-end web platforms for government and enterprise, from intuitive React interfaces to robust Node.js services and optimised SQL databases.',
}

export const about = {
  title: 'About me',
  text: 'Full-stack developer with over three years of experience engineering business-critical platforms for government and enterprise clients. I translate intricate operational requirements into secure, scalable and maintainable software.',
  more: 'My experience spans the complete development lifecycle, from requirements analysis and solution design to deployment and production support. I also conceive and develop independent products, and I am currently deepening my knowledge of AI with the aim of integrating intelligent capabilities into enterprise applications.',
}

export type Layer = { id: 'ui' | 'api' | 'data' | 'ops'; title: string; text: string; tools: string }
export const layers: Layer[] = [
  {
    id: 'ui',
    title: 'Front-end engineering',
    text: 'Interactive dashboards with drill-down analytics, multi-stage workflow forms and role-aware interfaces that adapt to each user’s responsibilities. Several are delivered bilingually, in English and Telugu.',
    tools: 'React, TypeScript, Tailwind CSS, MUI, DevExtreme',
  },
  {
    id: 'api',
    title: 'APIs and integrations',
    text: 'Modular REST services encompassing request validation, transactional integrity, file streaming, PDF generation and scheduled processing, integrated with land records, GIS, Aadhaar OTP, SMS, WhatsApp and banking systems over SFTP.',
    tools: 'Node.js, Express, Socket.IO',
  },
  {
    id: 'data',
    title: 'Database engineering',
    text: 'Relational schema design, query optimisation and cross-platform data migration, supported by automated scripts that reconcile every migrated dataset with its source.',
    tools: 'SQL Server, PostgreSQL, MySQL, Redis',
  },
  {
    id: 'ops',
    title: 'Security, quality and delivery',
    text: 'Secure authentication, granular role- and record-level authorisation, and automated testing across business logic, APIs and the browser, with dedicated support through deployment and go-live.',
    tools: 'JWT, role-based access, Vitest, Playwright, Git',
  },
]

export const job = {
  title: 'Experience',
  company: 'Dreamstep Software Innovations',
  role: 'Full-Stack Developer, May 2023 to present',
  text: 'I design, develop and support digital platforms that serve government departments and citizens, contributing at every stage from requirements analysis to production support while mentoring junior developers.',
}

export type Point = { title: string; text: string }
export type Screen = { beat: string; title: string; meta?: string; intro?: string; points: Point[]; stack?: string; links?: { label: string; href: string }[] }

/* the cards under Experience */
export const cards = [
  { beat: 'lps', title: 'Land pooling', text: 'Land administration' },
  { beat: 'parishkaram', title: 'Parishkaram', text: 'Grievance analytics' },
  { beat: 'registry', title: 'Grievance registry', text: 'Case management' },
  { beat: 'temples', title: 'Temple works', text: 'Programme monitoring' },
  { beat: 'investors', title: 'Investors portal', text: 'Database migration' },
  { beat: 'networks', title: 'APSFL and SGSS', text: 'Telecom and reporting' },
] as const
export const own = {
  title: 'Independent projects',
  text: 'Conceived, designed and developed independently, from architecture to deployment.',
  cards: [
    { beat: 'yaap', title: 'YaapZone', text: 'Encrypted messaging for Android' },
    { beat: 'milk', title: 'MilkNest', text: 'Smart dairy farm management' },
    { beat: 'kala', title: 'Kala Noir', text: 'Immersive studio website' },
  ],
} as const

export const work: Screen[] = [
  {
    beat: 'lps',
    title: 'Land pooling platform',
    meta: 'APCRDA, Amaravati. May 2025 to present. Collaborative team project.',
    intro: 'An end-to-end platform governing each land parcel from consent and survey through plot allotment and ten years of annuity payments.',
    points: [
      { title: 'Authentication and access control', text: 'Every API route enforces identity verification and role-based authorisation before a request is processed.' },
      { title: 'Unified application gateway', text: 'Consolidated five land applications behind a single port while preserving process-level isolation for each.' },
      { title: 'Report optimisation', text: 'Restructured a report that repeatedly evaluated eligibility across some 440,000 annual records, so that eligibility is now resolved once and reused.' },
    ],
    stack: 'React, TypeScript, Node.js, Express, SQL Server',
    links: [{ label: 'lps.apcrda.org', href: 'https://lps.apcrda.org' }],
  },
  {
    beat: 'lps-ledger',
    title: 'Land pooling: payments and data integrity',
    points: [
      { title: 'Annuity engine', text: 'Principal author of the calculation engine, which applies complex rules for agreement dates, land types, cut-off dates and resale, validated by approximately 550 test cases.' },
      { title: 'Automated bank integration', text: 'Automated the secure exchange of payment files and bank responses over SFTP, reducing status updates from half a day to 30 minutes.' },
      { title: 'Tamper detection', text: 'Implemented a SHA-256 hash chain linking every version of a land record, with integrity checks every five minutes and comprehensive verification each night.' },
    ],
  },
  {
    beat: 'parishkaram',
    title: 'Parishkaram',
    meta: 'APCRDA grievance redressal platform for citizens and officials.',
    points: [
      { title: 'Dashboard performance', text: 'Reduced loading time from 30 seconds to 5 by re-engineering the summary and deadline queries and moving departmental filtering to the server.' },
      { title: 'Drill-down analytics', text: 'Delivered interactive insight into deadlines, escalations, citizen feedback and call volumes, with direct access to the underlying tickets.' },
      { title: 'Management reporting', text: 'Developed structured summary and deadline reports with seamless Excel export.' },
    ],
    stack: 'React, Node.js, Express, SQL Server',
    links: [{ label: 'parishkaram.apcrda.org', href: 'https://parishkaram.apcrda.org' }],
  },
  {
    beat: 'registry',
    title: 'Palakollu Grievance Registry',
    meta: 'Citizen grievance management system. September 2024 to January 2025.',
    points: [
      { title: 'Structured case workflow', text: 'Implemented a transparent ticket lifecycle covering registration, assignment, progress tracking and resolution.' },
      { title: 'Service and data layer', text: 'Developed validated REST endpoints in Express for the creation, retrieval and maintenance of records in MySQL.' },
      { title: 'Role-based experience', text: 'Tailored dashboards, data visibility and permitted actions to each user’s role.' },
    ],
    stack: 'React, Node.js, Express, MySQL',
    links: [{ label: 'nimmala.dreamstep.in (sign-in page)', href: 'https://nimmala.dreamstep.in' }],
  },
  {
    beat: 'temples',
    title: 'Temple works platform',
    meta: 'State endowments department. 2026. Collaborative team project.',
    points: [
      { title: 'Programme dashboard', text: 'Presents funding, workflow progress and detailed breakdowns through interconnected filters and exportable lists.' },
      { title: 'Verified data onboarding', text: 'Imported 1,788 sanctioned temple records through repeatable scripts, reconciled against the source file.' },
      { title: 'Jurisdiction-based reporting', text: 'Restricts each officer’s reports to the districts within their authority.' },
      { title: 'Optimised initialisation', text: 'Streamlined platform metadata loading into five set-based queries.' },
    ],
    stack: 'React, TypeScript, Node.js, PostgreSQL',
  },
  {
    beat: 'investors',
    title: 'Investors portal',
    meta: '2024. Subsequently placed on hold by the client.',
    points: [
      { title: 'Database migration', text: 'Migrated application queries from MySQL to SQL Server, resolving dialect incompatibilities and validating the accuracy of results.' },
      { title: 'Application modules', text: 'Developed React modules backed by REST APIs, with JWT authentication, input validation and centralised error handling.' },
    ],
    stack: 'React, Node.js, Express, MySQL, SQL Server',
  },
  {
    beat: 'networks',
    title: 'APSFL and SGSS',
    meta: 'Telecommunications and public-service platforms.',
    points: [
      { title: 'APSFL', text: 'Enhanced workflows, conducted testing and converted queries to PostgreSQL across business support, middleware and set-top box systems.' },
      { title: 'SGSS, 2025', text: 'Delivered dashboards, MIS reports and data remediation in close collaboration with an external team.' },
    ],
    stack: 'React, Node.js, PostgreSQL',
  },
]

export const yaap: Screen[] = [
  {
    beat: 'yaap',
    title: 'YaapZone',
    meta: 'Independent product. Android application, server and database developed single-handedly.',
    points: [
      { title: 'On-device encryption', text: 'Messages are encrypted before leaving the device, so the server holds no key to read them. Built on published X25519 and XChaCha20-Poly1305 libraries; not independently audited.' },
      { title: 'Reliable message delivery', text: 'Each message, its receipts and the conversation preview are committed in a single transaction, and retries return the original rather than creating duplicates.' },
    ],
    stack: 'React Native, Node.js, Socket.IO, MySQL, Redis, Firebase',
  },
  {
    beat: 'yaap-open',
    title: 'YaapZone: secure groups',
    points: [
      { title: 'Dynamic key management', text: 'The conversation key is sealed individually for each member and renewed with the next message whenever membership changes.' },
      { title: 'Concurrency control', text: 'Group-level locking prevents conflicting administrative actions, such as two administrators removing each other simultaneously.' },
      { title: 'Quality and features', text: 'Supported by 112 automated test cases, with push notifications, scheduled messaging and in-app updates.' },
    ],
  },
]

export type Product = Screen & { beat: 'kala' | 'milk'; image: string; width: number; height: number }
export const products: Product[] = [
  {
    beat: 'milk',
    title: 'MilkNest',
    meta: 'Independent product. Smart dairy farm management across multiple branches.',
    image: '/milknest.webp', width: 1200, height: 575,
    points: [
      { title: 'Built-in domain safeguards', text: 'Business rules automatically exclude cattle under treatment, or in their dry period before calving, from milking records.' },
      { title: 'Complete product ecosystem', text: 'Comprises an API, administration application and public website, covering cattle, milk production, health and breeding.' },
    ],
    stack: 'React, Node.js, Express, MySQL, Redis',
    links: [{ label: 'Visit the site', href: 'https://milk-nest.netlify.app' }, { label: 'Admin app', href: 'https://milknest-admin.netlify.app' }],
  },
  {
    beat: 'kala',
    title: 'Kala Noir',
    meta: 'Digital presence for a tattoo studio in Rajamahendravaram.',
    image: '/kala-noir.webp', width: 1200, height: 633,
    points: [
      { title: 'Live platform', text: 'Showcases the studio’s portfolio and artists, with integrated appointment booking.' },
      { title: 'Upcoming release', text: 'Shown here: an immersive redesign featuring 3D scenes, tested across 32 screen sizes.' },
    ],
    stack: 'React, Tailwind CSS, Three.js, GSAP',
    links: [{ label: 'Visit the live site', href: 'https://kalanoirtattoo.com/' }],
  },
]

export const contact = {
  education: 'B.Tech, JNTU Kakinada. Currently advancing my knowledge of Python, LLM APIs and retrieval-augmented generation.',
}
