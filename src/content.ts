// Every word on the site lives here.

export const person = {
  name: 'Syam Vara Prasad Kundrapu',
  shortName: 'Syam Kundrapu',
  email: 'shyamprasad9985@gmail.com',
  linkedin: 'https://www.linkedin.com/in/syam-vara-prasad-kundrapu-775576306/',
  github: 'https://github.com/Shyam9985',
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
    tools: 'JWT, role-based access, Playwright, Git',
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
  { beat: 'lps', title: 'Land pooling', text: 'Consent to plot allotment' },
  { beat: 'parishkaram', title: 'Parishkaram', text: 'Grievance analytics' },
  { beat: 'registry', title: 'Grievance registry', text: 'Case management' },
  { beat: 'temples', title: 'Srivani Temples', text: 'Programme monitoring' },
  { beat: 'investors', title: 'Investors portal', text: 'Database migration' },
  { beat: 'sgss', title: 'SGSS', text: 'Super GST, Super Savings' },
] as const
export const own = {
  title: 'Independent projects',
  text: 'Products I plan, build and deploy outside my professional role, with the support of AI tools.',
  cards: [
    { beat: 'milk', title: 'MilkNest', text: 'Smart dairy farm management' },
    { beat: 'yaap', title: 'YaapZone', text: 'Encrypted messaging for Android' },
    { beat: 'kala', title: 'Kala Noir', text: 'Website for a tattoo studio' },
  ],
} as const

export const work: Screen[] = [
  {
    beat: 'lps',
    title: 'Land pooling platform',
    meta: 'APCRDA, Government of Andhra Pradesh. May 2025 to present. Core project.',
    intro: 'APCRDA’s platform for the complete land pooling lifecycle in Amaravati, with my contributions spanning almost all of its modules.',
    points: [
      { title: 'End-to-end workflow', text: 'Developed the workflow that takes each application from farmer consent through survey and agreement to plot allotment and handover.' },
      { title: 'Plot options', text: 'Implemented the screens where farmers choose residential and commercial plots within their entitlement, individually or jointly, with Aadhaar validation.' },
      { title: 'MIS reports', text: 'Delivered management reports on consent, land extent, plot entitlement and annuity, optimised for datasets of some 440,000 annual records.' },
    ],
    stack: 'React, TypeScript, Node.js, Express, SQL Server',
    links: [{ label: 'lands.apcrda.org', href: 'https://lands.apcrda.org' }],
  },
  {
    beat: 'lps-ledger',
    title: 'Land pooling: annuity and land integrity',
    points: [
      { title: 'Annuity module', text: 'Implemented the ten-year annuity module and its calculation engine, applying rules for agreement dates, land types, cut-off dates and resale, validated by approximately 550 test cases.' },
      { title: 'Automated payments', text: 'Automated the secure exchange of payment files and bank responses over SFTP, reducing status updates from half a day to 30 minutes.' },
      { title: 'Land tampering detection', text: 'Implemented a SHA-256 hash chain linking every version of a land record, with integrity checks every five minutes and comprehensive verification each night.' },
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
    title: 'TTD Srivani Temples',
    meta: 'Endowments Department, Government of Andhra Pradesh. 2026. Collaborative team project.',
    intro: 'A statewide programme to build 5,000 temples, from citizens’ proposals to sanction and construction.',
    points: [
      { title: 'Programme dashboard', text: 'Presents funding, workflow progress and detailed breakdowns through interconnected filters and exportable lists.' },
      { title: 'Citizen portal', text: 'Redesigned the public home page, where citizens propose a temple and track its progress.' },
      { title: 'Verified data onboarding', text: 'Imported 1,788 sanctioned temple records through repeatable scripts, reconciled against the source file.' },
      { title: 'Jurisdiction-based reporting', text: 'Restricts each officer’s reports to the districts within their authority.' },
    ],
    stack: 'React, TypeScript, Node.js, PostgreSQL',
    links: [{ label: 'ttdsrivanitemples.com', href: 'https://ttdsrivanitemples.com/portal/' }],
  },
  {
    beat: 'investors',
    title: 'Investors portal',
    meta: '2025. Subsequently placed on hold by the client.',
    points: [
      { title: 'Database migration', text: 'Migrated application queries from MySQL to SQL Server, resolving dialect incompatibilities and validating the accuracy of results.' },
      { title: 'Application modules', text: 'Developed React modules backed by REST APIs, with JWT authentication, input validation and centralised error handling.' },
    ],
    stack: 'React, Node.js, Express, MySQL, SQL Server',
  },
  {
    beat: 'sgss',
    title: 'SGSS: Super GST, Super Savings',
    meta: '2025. 45-day live campaign.',
    intro: 'A fast-paced campaign platform supporting events conducted week by week, enhanced continuously while in live use.',
    points: [
      { title: 'Campaign dashboard', text: 'Developed the dashboard used to monitor campaign activity as each week’s events took place.' },
      { title: 'Rapid live delivery', text: 'Received new requirements while the platform was in live use, then developed and released them to production during the campaign.' },
      { title: 'Reports and technical support', text: 'Delivered MIS reports and data corrections, and provided technical support throughout the campaign.' },
    ],
    stack: 'React, Node.js, SQL',
  },
]

export const yaap: Screen[] = [
  {
    beat: 'yaap',
    title: 'YaapZone',
    meta: 'Personal project. Android messaging application, built entirely with AI tools.',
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
    meta: 'My principal independent product. 2026.',
    intro: 'A dairy management platform for farms with multiple branches, comprising an API, an administration application and a public website.',
    image: '/milknest.webp', width: 1200, height: 575,
    points: [
      { title: 'Complete herd management', text: 'Unites cattle records, milk production, health and breeding, with dashboards for yield, quality and herd composition.' },
      { title: 'Built-in safeguards', text: 'Excludes cattle under treatment or in their dry period from milking, and raises alerts for withdrawal periods and approaching calvings.' },
      { title: 'Configurable access', text: 'Roles, permissions and menus are managed within the application, and each user sees only the farms and branches within their assigned area.' },
    ],
    stack: 'React, Node.js, Express, MySQL, Redis',
    links: [{ label: 'Visit the site', href: 'https://milk-nest.netlify.app' }, { label: 'Admin app', href: 'https://milknest-admin.netlify.app' }],
  },
  {
    beat: 'kala',
    title: 'Kala Noir',
    meta: 'Website for a friend’s tattoo studio in Rajamahendravaram.',
    image: '/kala-noir.webp', width: 1200, height: 633,
    points: [
      { title: 'From development to launch', text: 'Developed the website, registered its domain and managed the deployment. It presents the studio’s portfolio and artists, with appointment booking.' },
      { title: 'Upcoming release', text: 'Shown here: an immersive redesign featuring 3D scenes, tested across 32 screen sizes.' },
    ],
    stack: 'React, Tailwind CSS, Three.js, GSAP',
    links: [{ label: 'Visit the live site', href: 'https://kalanoirtattoo.com/' }],
  },
]

export const contact = {
  education: 'B.Tech, JNTU Kakinada. Currently advancing my knowledge of Python, LLM APIs and retrieval-augmented generation.',
}
