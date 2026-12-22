import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Compass,
  FileCheck2,
  FolderKanban,
  Layers,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SERVICE_DEPARTMENTS } from '@/data/services-catalog';
import { LycaMascot } from '@/components/brand/LycaMascot';

export default function LandingPage() {
  return (
    <AppShell workspaceLayout={false}>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden ly-gradient-hero text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#E4E4E7]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                LYCANOR · TRUTH WITH DARE
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Where Potential Meets Possibility.
              </h1>
              <p className="mt-5 max-w-2xl text-lg text-white/85">
                An intelligent professional ecosystem to learn, build, connect, showcase, and grow.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/explore"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 text-base font-semibold text-[#09090B] shadow-md hover:bg-[#F4F4F5] transition"
                >
                  Explore LYCANOR
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/auth/signup"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-base font-semibold text-white hover:bg-white/20 transition"
                >
                  Join the Community
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-white/80">
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-white" aria-hidden="true" />
                  Unified Social-Professional Network
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#E4E4E7]" aria-hidden="true" />
                  Lyca AI &amp; Resume Studio
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                  Admin-Managed Real Opportunities
                </span>
              </div>
            </div>

            {/* Brand Emblem + Ecosystem Preview Composition */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/8 p-5 backdrop-blur-md shadow-2xl space-y-4">
                <div className="flex items-center gap-4 border-b border-white/15 pb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/lycanor-emblem.jpg"
                    alt="LYCANOR geometric crest emblem"
                    className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/40"
                  />
                  <div>
                    <p className="text-base font-bold tracking-wider">LYCANOR ECOSYSTEM</p>
                    <p className="text-xs text-white/75">
                      Students · Freelancers · Professionals · Alumni · Organisations
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white/10 p-3.5">
                    <p className="text-xs font-semibold text-[#D4D4D8]">Social Proof</p>
                    <p className="mt-1 text-xs text-white/85">
                      Share stories, multi-image carousels, milestones &amp; verified achievements.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3.5">
                    <p className="text-xs font-semibold text-white">AI Career Suite</p>
                    <p className="mt-1 text-xs text-white/85">
                      Lyca coach, JD resume tailoring, study timer &amp; 8-axis skill-gap radar.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-white/10 border border-white/15 p-3.5">
                  <div className="flex items-center gap-3">
                    <LycaMascot size={36} />
                    <div>
                      <p className="text-xs font-semibold">Meet Lyca</p>
                      <p className="text-[11px] text-white/75">
                        Your intelligent learning &amp; growth companion
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/study-studio"
                    className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#09090B] hover:bg-[#F4F4F5]"
                  >
                    Try Studio
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT EXPLANATION & HOW LYCANOR WORKS */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge tone="forest">How LYCANOR Works</Badge>
            <h2 className="mt-3 text-3xl font-bold text-dark">
              One unified platform from skill building to managed delivery
            </h2>
            <p className="mt-2 text-sm text-grey">
              LYCANOR is not a conventional job board or automated bidding portal. Individuals grow
              through community and AI guidance while LYCANOR administration connects verified talent
              with real organisational projects.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Learn & Plan',
                desc: 'Follow personalized roadmaps with live study timers, notes & video summarisation, and Lyca AI.',
                icon: BookOpen,
                tone: 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]',
              },
              {
                step: '02',
                title: 'Showcase & Connect',
                desc: 'Publish highlights, project carousels, and achievements in an Instagram-inspired professional feed.',
                icon: Users,
                tone: 'bg-[#F4F4F5] text-[#09090B] dark:bg-[#27272A] dark:text-white',
              },
              {
                step: '03',
                title: 'Validate Skills',
                desc: 'Analyse resume-JD fit, close skill gaps on an 8-axis radar, and submit practical proof.',
                icon: Radar,
                tone: 'bg-[#F4F4F5] text-[#09090B] dark:bg-[#27272A] dark:text-white',
              },
              {
                step: '04',
                title: 'Managed Opportunities',
                desc: 'Organisations partner with LYCANOR administration, which manually selects and coordinates teams.',
                icon: Target,
                tone: 'bg-[#18181B] text-white dark:bg-[#E4E4E7] dark:text-[#09090B]',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} hoverable>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-extrabold tracking-wider text-grey">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-dark">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-grey">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. AI-POWERED LEARNING & CAREER SUITE */}
      <section className="border-y border-border-subtle bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="aqua">Intelligent Growth Tools</Badge>
              <h2 className="mt-2 text-3xl font-bold text-dark">
                Built for daily learning momentum &amp; career readiness
              </h2>
            </div>
            <Link
              href="/learning"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
            >
              Browse 24 Roadmaps <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Lyca AI Companion',
                desc: 'Floating study & career assistant offering concept explanations, debugging help, and roadmap advice.',
                icon: Sparkles,
                href: '/study-studio',
              },
              {
                title: 'Resume & JD Tailoring',
                desc: 'Compare your resume against any job description, discover missing skills, and refine bullet points honestly.',
                icon: FileCheck2,
                href: '/resume',
              },
              {
                title: 'Skill-Gap Radar Analysis',
                desc: 'Visualise strengths across technical depth, implementation, documentation, and problem-solving.',
                icon: Radar,
                href: '/assessments',
              },
              {
                title: 'Notes & Video Summariser',
                desc: 'Turn PDF/DOCX notes and lecture transcripts into structured concepts, flashcards, and revision quizzes.',
                icon: Compass,
                href: '/study-studio',
              },
              {
                title: 'Roadmap & Focus Timer',
                desc: 'Track daily study targets, circular timer sessions, streaks, and stage-by-stage completion.',
                icon: BookOpen,
                href: '/learning',
              },
              {
                title: 'Achievements & Activity Center',
                desc: 'Collect hackathons, certifications, and project badges and publish them directly to the community.',
                icon: Award,
                href: '/achievements',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <Link key={feat.title} href={feat.href} className="group">
                  <Card hoverable className="h-full">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sage text-forest">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3.5 text-base font-bold text-dark group-hover:text-forest">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-grey">{feat.desc}</p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEATURED SERVICES & PROJECT DELIVERY */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="terracotta">15 Technology &amp; Creative Divisions</Badge>
              <h2 className="mt-2 text-3xl font-bold text-dark">
                Organisational capabilities delivered with accountability
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
            >
              Explore all 15 divisions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_DEPARTMENTS.slice(0, 9).map((dept) => (
              <Link key={dept.slug} href={`/services/${dept.slug}`}>
                <Card hoverable className="h-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-grey">
                      DIV {String(dept.departmentNumber).padStart(2, '0')}
                    </span>
                    <Layers className="h-4 w-4 text-grey" aria-hidden="true" />
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-dark">{dept.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-grey">{dept.description}</p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA */}
      <section className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Card padding="lg" className="ly-gradient-hero text-white border-0 flex flex-col justify-between">
              <div>
                <Badge tone="yellow">For Learners, Alumni &amp; Freelancers</Badge>
                <h2 className="mt-3 text-2xl font-bold">
                  Showcase your craft and build verifiable proof.
                </h2>
                <p className="mt-2 text-sm text-white/80">
                  Join students, professionals, and alumni learning together, sharing stories, and
                  qualifying for curated LYCANOR opportunities.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#09090B] hover:bg-[#F4F4F5]"
                >
                  Join the Community
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex min-h-11 items-center rounded-xl border border-white/30 px-5 text-sm font-semibold text-white hover:bg-white/15"
                >
                  Explore Feed
                </Link>
              </div>
            </Card>

            <Card padding="lg" className="flex flex-col justify-between">
              <div>
                <Badge tone="forest">For Companies &amp; Organisations</Badge>
                <h2 className="mt-3 text-2xl font-bold text-dark">
                  Bring your project, internship, or capability need to LYCANOR.
                </h2>
                <p className="mt-2 text-sm text-grey">
                  Communicate requirements directly to LYCANOR administration. We protect
                  confidentiality, select qualified partners manually, and manage end-to-end
                  delivery.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/services#enquiry"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white"
                >
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Submit Requirement
                </Link>
                <Link
                  href="/opportunities"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle px-5 text-sm font-semibold text-dark hover:bg-sage/60"
                >
                  <FolderKanban className="h-4 w-4" aria-hidden="true" />
                  View Opportunities
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
