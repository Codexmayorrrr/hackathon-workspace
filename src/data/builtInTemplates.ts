import { WorkspaceTemplate } from '../types';

export interface FigmaWorkspaceTemplate extends WorkspaceTemplate {
  promptTitle: string;
  promptQuestion: string;
  metaLabel: string;
}

export const BUILT_IN_TEMPLATES: FigmaWorkspaceTemplate[] = [
  {
    id: 'tpl-one-pager',
    code: 'TEMPLATE / 01',
    title: 'Project one-pager',
    subtitle: 'A clear starting point, made yours.',
    promptTitle: 'The problem',
    promptQuestion: 'Who are you building for? What makes this urgent?',
    metaLabel: 'Applications · 6 sections',
    category: 'applications',
    previewSections: [
      { label: '01 · Core Problem', lines: 'Who are you building for? What makes this urgent?' },
    ],
    body: `## The problem
Who are you building for? What makes this urgent?

## Your solution
Describe the working core flow and measurable outcome.

## Technical Architecture & Stack
- Frontend: 
- Backend / Smart Contracts: `,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'tpl-hackathon-application',
    code: 'TEMPLATE / 02',
    title: 'Hackathon application',
    subtitle: 'A clear starting point, made yours.',
    promptTitle: 'Your solution',
    promptQuestion: 'Describe what you will build and why it matters.',
    metaLabel: 'Applications · 8 questions',
    category: 'applications',
    previewSections: [
      { label: 'Your solution', lines: 'Describe what you will build and why it matters.' },
    ],
    body: `## What are you building?
Describe what you will build and why it matters.

## Team Credentials & Links
- Builder 1: [Role + GitHub/Shipped link]
- Builder 2: [Role + GitHub/Shipped link]

## 48-Hour Build Plan
- Hour 0–12: Schema, auth & API integration
- Hour 12–36: End-to-end transaction flow on testnet
- Hour 36–48: Demo video & portal verification`,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'tpl-pitch-deck-outline',
    code: 'TEMPLATE / 03',
    title: 'Pitch deck outline',
    subtitle: 'A clear starting point, made yours.',
    promptTitle: 'Tell a clear story',
    promptQuestion: 'Problem → solution → traction → the ask.',
    metaLabel: 'Pitch decks · 10 slides',
    category: 'pitch_decks',
    previewSections: [
      { label: 'Tell a clear story', lines: 'Problem → solution → traction → the ask.' },
    ],
    body: `Slide 1: Title & 1-sentence value hook
Slide 2: Problem & urgent user friction
Slide 3: Live product walkthrough
Slide 4: Sponsor API / protocol integration
Slide 5: Validation & early telemetry
Slide 6: Distribution & unit economics
Slide 7: Why this team ships fast
Slide 8: Post-hackathon roadmap & ask`,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'tpl-build-sprint-planner',
    code: 'TEMPLATE / 04',
    title: 'Build sprint planner',
    subtitle: 'A clear starting point, made yours.',
    promptTitle: 'From idea to demo',
    promptQuestion: 'Scope the MVP, assign owners, and track milestones.',
    metaLabel: 'Build planning · 5 sections',
    category: 'build_planning',
    previewSections: [
      { label: 'From idea to demo', lines: 'Scope the MVP, assign owners, and track milestones.' },
    ],
    body: `## Sprint Checkpoints
1. [Hour 4] Repo initialized, secrets verified, scope locked.
2. [Hour 18] Core workflow passing integration test.
3. [Hour 32] Frontend connected to live endpoint.
4. [Hour 42] 2-minute uncut walkthrough recorded.
5. [Hour 46] Submission portal links checked.`,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'tpl-team-introduction',
    code: 'TEMPLATE / 05',
    title: 'Team introduction',
    subtitle: 'A clear starting point, made yours.',
    promptTitle: 'Meet the builders',
    promptQuestion: 'Roles, relevant experience, and what you bring.',
    metaLabel: 'Applications · 4 sections',
    category: 'applications',
    previewSections: [
      { label: 'Meet the builders', lines: 'Roles, relevant experience, and what you bring.' },
    ],
    body: `We are a Lagos-based team combining product design, engineering, and a shared interest in accessible financial tools. Previously built production payment APIs across West Africa.`,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'tpl-demo-day-checklist',
    code: 'TEMPLATE / 06',
    title: 'Demo day checklist',
    subtitle: 'A clear starting point, made yours.',
    promptTitle: 'Ready for the stage',
    promptQuestion: 'Test your demo, rehearse your story, share the link.',
    metaLabel: 'Build planning · 12 tasks',
    category: 'build_planning',
    previewSections: [
      { label: 'Ready for the stage', lines: 'Test your demo, rehearse your story, share the link.' },
    ],
    body: `- [ ] Tested deployed live URL inside incognito browser session
- [ ] Confirmed GitHub repo is public with clean setup README & license
- [ ] Verified demo video playback under 2 minutes with captions
- [ ] Checked sponsor track checkboxes in portal submission`,
    createdAt: '2026-11-15T09:00:00Z',
  },
];
