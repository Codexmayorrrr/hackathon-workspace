import React, { useMemo, useState } from 'react';
import { ExternalLink, Github } from 'lucide-react';
import { AccessibleModal } from '../components/ui/AccessibleModal';

type ProgramFilter = 'all' | 'hackathon' | 'grant' | 'accelerator';

interface PlaybookEntry {
  id: string;
  index: string;
  projectName: string;
  program: string;
  programType: Exclude<ProgramFilter, 'all'>;
  track: string;
  summary: string;
  playbookTag: string;
  whyTheyWon: string;
  architectureHighlights: string[];
  repoUrl?: string;
  demoUrl?: string;
}

const PLAYBOOKS: PlaybookEntry[] = [
  {
    id: 'korapay',
    index: '01',
    projectName: 'KoraPay',
    program: 'Lagos FinTech & Stablecoin Buildathon 2025',
    programType: 'hackathon',
    track: 'Fintech',
    summary: 'A clearer route to everyday cross-border payments.',
    playbookTag: 'Fintech · Demo breakdown',
    whyTheyWon:
      'Skipped multi-screen onboarding during the live 3-minute pitch and executed an actual cross-border payout end to end.',
    architectureHighlights: [
      'Deterministic state machine separating quote lock from settlement finality',
      'Offline USSD fallback queue with SMS receipt verification',
      'Public Postman collection and load test metrics included in README',
    ],
    repoUrl: 'https://github.com/korapay-demo/settlement-core',
    demoUrl: 'https://youtube.com',
  },
  {
    id: 'gridwise',
    index: '02',
    projectName: 'Gridwise',
    program: 'Ethereum Climate & Energy Grants 2025',
    programType: 'grant',
    track: 'Climate & Energy',
    summary: 'Making energy usage easier to understand and act on.',
    playbookTag: 'Climate & Energy · Problem framing',
    whyTheyWon:
      'Anchored the grant proposal on telemetry logs from 4 community inverters instead of generic projection slides.',
    architectureHighlights: [
      'Signed hardware attestation daemon running in under 4MB RAM',
      'Batched rollup proofs reducing verification overhead by 94%',
      'Milestone budget tied strictly to verifiable pilot deployments',
    ],
    repoUrl: 'https://github.com/gridwise-energy/telemetry-node',
    demoUrl: 'https://youtube.com',
  },
  {
    id: 'carebridge',
    index: '03',
    projectName: 'CareBridge',
    program: 'Techstars Lagos Accelerator Cohort',
    programType: 'accelerator',
    track: 'Healthtech',
    summary: 'Connecting people with the right care, sooner.',
    playbookTag: 'Healthtech · Pitch structure',
    whyTheyWon:
      'Brought letters of intent from neighborhood pharmacies and showed unit economics cleanly on one focused slide.',
    architectureHighlights: [
      'Zero-install triage workflow built over existing clinic messaging',
      'Automated batch expiry alerts reducing wasted cold-chain stock by 38%',
      'Focused 90-day pilot wedge across two urban clinic clusters',
    ],
    repoUrl: 'https://github.com/carebridge-health/pilot-stack',
    demoUrl: 'https://youtube.com',
  },
];

const RUBRIC_STEPS = [
  {
    num: '01',
    title: 'A specific problem',
    body: 'One user, one pain point, one clear outcome.',
  },
  {
    num: '02',
    title: 'A working core',
    body: 'Prove the essential flow before adding features.',
  },
  {
    num: '03',
    title: 'Evidence over claims',
    body: 'Show the demo, explain the trade-offs.',
  },
];

export const WinnersLeaderboardPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('All tracks');
  const [programFilter, setProgramFilter] = useState<ProgramFilter>('all');
  const [activePlaybook, setActivePlaybook] = useState<PlaybookEntry | null>(null);

  const filteredPlaybooks = useMemo(() => {
    return PLAYBOOKS.filter((item) => {
      if (programFilter !== 'all' && item.programType !== programFilter) return false;
      if (selectedTrack !== 'All tracks' && item.track !== selectedTrack) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.projectName.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.track.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [programFilter, selectedTrack, searchQuery]);

  const featuredSpotlight = PLAYBOOKS[0];

  return (
    <div className="space-y-8 pb-16 min-w-0">
      {/* Header matching 06-winners.png */}
      <div className="space-y-2">
        <h1 className="font-display text-[30px] leading-[36px] font-normal text-[#18181B]">
          Winners
        </h1>
        <p className="text-[14px] leading-[21px] text-[#52525B] max-w-[65ch]">
          Learn from the projects that stood out. Bring those lessons into your next build.
        </p>
      </div>

      {/* Filter Toolbar matching 06-winners.png */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="w-40">
              <label htmlFor="playbook-search" className="sr-only">
                Search projects
              </label>
              <input
                id="playbook-search"
                type="search"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field-surface w-full rounded-[6px] px-3 h-[34px] text-base sm:text-[12px] font-medium placeholder:text-[#18181B]"
              />
            </div>
            <span className="text-[12px] text-[#52525B]">
              Browse the ideas behind the outcomes
            </span>
          </div>

          <div>
            <label htmlFor="track-select" className="sr-only">
              Filter by track
            </label>
            <select
              id="track-select"
              value={selectedTrack}
              onChange={(e) => setSelectedTrack(e.target.value)}
              className="field-surface rounded-[6px] px-3 h-[34px] text-base sm:text-[12px] font-medium text-[#18181B]"
            >
              <option value="All tracks">All tracks ▾</option>
              <option value="Fintech">Fintech</option>
              <option value="Climate & Energy">Climate & Energy</option>
              <option value="Healthtech">Healthtech</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { id: 'all', label: 'All projects' },
              { id: 'hackathon', label: 'Hackathons' },
              { id: 'grant', label: 'Grants' },
              { id: 'accelerator', label: 'Accelerators' },
            ] as const
          ).map((tab) => {
            const active = programFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProgramFilter(tab.id)}
                className={`px-3 h-[34px] rounded-[6px] text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F3F3F6] text-[#52525B] hover:text-[#18181B] hover:bg-[#E5E5EA]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* COMMUNITY SPOTLIGHT Hero matching winners-v2.png (#FDFDFD surface) */}
      <section className="bg-[#FDFDFD] rounded-[8px] p-7">
        <div className="grid grid-cols-1 lg:grid-cols-[408px_minmax(0,1fr)] gap-6 items-start">
          {/* Left Narrative */}
          <div className="space-y-3">
            <div>
              <span className="inline-flex items-center px-3 h-[34px] rounded-[6px] bg-[#F3E8FF] text-[#3B0764] text-[11px] font-semibold uppercase tracking-[0.04em]">
                COMMUNITY SPOTLIGHT
              </span>
            </div>

            <h2 className="font-display text-[28px] leading-[36px] font-normal text-[#18181B]">
              Small transfers.
              <br />
              Bigger possibilities.
            </h2>

            <p className="text-[14px] leading-[21px] text-[#52525B]">
              KoraPay is a concept for simpler cross-border payments. Explore how a focused problem statement becomes a convincing build and demo.
            </p>

            <div className="text-[12px] font-medium text-[#18181B]">
              KoraPay · Fintech / Web3
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setActivePlaybook(featuredSpotlight)}
                className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 h-[34px] rounded-[6px] text-[12px] font-medium"
              >
                <span>Explore project story</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Right Rubric Panel */}
          <div className="bg-white rounded-[8px] p-6 space-y-4">
            <h3 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
              What makes a strong submission?
            </h3>

            <div className="space-y-3.5">
              {RUBRIC_STEPS.map((step) => (
                <div key={step.num} className="flex items-start gap-3">
                  <span className="w-9 h-[34px] rounded-[6px] bg-[#F3E8FF] text-[#3B0764] text-[12px] font-medium flex items-center justify-center flex-shrink-0 tabular-nums">
                    {step.num}
                  </span>
                  <div className="space-y-0.5">
                    <div className="text-[13px] font-medium text-[#18181B]">{step.title}</div>
                    <p className="text-[12px] leading-[18px] text-[#52525B]">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stacked Project Playbooks matching 06-winners.png */}
      <section className="space-y-4">
        <h2 className="font-display text-[18px] leading-[27px] font-normal text-[#18181B]">
          Project playbooks
        </h2>

        {filteredPlaybooks.length === 0 ? (
          <div className="bg-[#FDFDFD] rounded-[8px] p-8 text-center space-y-2">
            <p className="text-[14px] font-semibold text-[#18181B]">No matching playbooks</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTrack('All tracks');
                setProgramFilter('all');
              }}
              className="px-4 h-[34px] rounded-[6px] bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[12px] font-medium text-[#18181B]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPlaybooks.map((item) => (
              <article
                key={item.id}
                className="surface-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-5 min-w-0 flex-1">
                  <span className="w-9 h-[34px] rounded-[6px] bg-[#F3E8FF] text-[#3B0764] text-[12px] font-medium flex items-center justify-center flex-shrink-0 tabular-nums">
                    {item.index}
                  </span>

                  <div className="space-y-0.5 min-w-0">
                    <h3 className="font-display text-[17px] leading-[26px] font-normal text-[#18181B]">
                      {item.projectName}
                    </h3>
                    <p className="text-[13px] leading-[20px] text-[#52525B]">{item.summary}</p>
                    <div className="text-[11px] text-[#71717A]">{item.playbookTag}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePlaybook(item)}
                  className="bg-[#F3F3F6] hover:bg-[#E5E5EA] text-[#18181B] px-3.5 h-[34px] rounded-[6px] text-[12px] font-medium inline-flex items-center gap-1.5 flex-shrink-0 self-start sm:self-center"
                >
                  <span>View story</span>
                  <span aria-hidden="true">→</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="text-[11px] text-[#71717A]">
        Showcase preview: these project stories are illustrative examples, not verified competition results.
      </p>

      {/* Playbook Breakdown Modal */}
      <AccessibleModal
        isOpen={Boolean(activePlaybook)}
        onClose={() => setActivePlaybook(null)}
        title={activePlaybook?.projectName || ''}
        subtitle={activePlaybook?.program}
        size="md"
      >
        {activePlaybook && (
          <div className="space-y-4">
            <p className="text-[13px] leading-[20px] text-[#52525B]">{activePlaybook.summary}</p>

            <div className="p-4 rounded-[8px] bg-[#F7F7F9] space-y-1">
              <div className="text-[12px] font-semibold text-[#18181B]">Why it stood out</div>
              <p className="text-[13px] leading-[20px] text-[#52525B]">
                “{activePlaybook.whyTheyWon}”
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[12px] font-semibold text-[#18181B]">Key execution choices</div>
              <ul className="space-y-1.5">
                {activePlaybook.architectureHighlights.map((pt, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[13px] text-[#52525B]"
                  >
                    <span className="w-5 h-5 rounded-[6px] bg-[#F3E8FF] text-[#3B0764] text-[11px] font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-3 pt-2 flex-wrap">
              {activePlaybook.repoUrl && (
                <a
                  href={activePlaybook.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] text-[#18181B] text-[12px] font-medium"
                >
                  <Github aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Inspect repo</span>
                </a>
              )}
              {activePlaybook.demoUrl && (
                <a
                  href={activePlaybook.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 h-[34px] rounded-[6px] bg-[#F3F3F6] text-[#18181B] text-[12px] font-medium"
                >
                  <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Watch demo</span>
                </a>
              )}
            </div>
          </div>
        )}
      </AccessibleModal>
    </div>
  );
};
