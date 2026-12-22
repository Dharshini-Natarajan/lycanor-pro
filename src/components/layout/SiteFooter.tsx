import React from 'react';
import Link from 'next/link';
import { LycanorLogo } from '@/components/brand/LycanorLogo';

export function SiteFooter() {
  return (
    <footer className="ly-footer-black mt-auto border-t border-[#27272A] bg-black text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <LycanorLogo />
            <p className="mt-3 text-sm text-grey">
              Where Potential Meets Possibility.
            </p>
            <p className="mt-2 text-xs text-grey">
              An intelligent professional community, AI learning ecosystem, and admin-managed
              project delivery organisation.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-grey">
              Community &amp; Growth
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/explore" className="text-dark hover:text-forest">
                  Explore LYCANOR
                </Link>
              </li>
              <li>
                <Link href="/posts" className="text-dark hover:text-forest">
                  Social Feed &amp; Stories
                </Link>
              </li>
              <li>
                <Link href="/community" className="text-dark hover:text-forest">
                  Community Members
                </Link>
              </li>
              <li>
                <Link href="/achievements" className="text-dark hover:text-forest">
                  Achievements Center
                </Link>
              </li>
              <li>
                <Link href="/verify" className="text-dark hover:text-forest">
                  Verify Certificate
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-grey">
              AI Tools &amp; Delivery
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/learning" className="text-dark hover:text-forest">
                  Learning Roadmaps
                </Link>
              </li>
              <li>
                <Link href="/study-studio" className="text-dark hover:text-forest">
                  Lyca AI &amp; Summariser
                </Link>
              </li>
              <li>
                <Link href="/resume" className="text-dark hover:text-forest">
                  Resume &amp; JD Tailoring
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-dark hover:text-forest">
                  15 Service Divisions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-grey">
              Governance &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/legal/privacy" className="text-dark hover:text-forest">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="text-dark hover:text-forest">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" className="text-dark hover:text-forest">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/community-guidelines" className="text-dark hover:text-forest">
                  Community Guidelines
                </Link>
              </li>
              <li>
                <Link href="/legal/acceptable-use" className="text-dark hover:text-forest">
                  Acceptable Use Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#27272A] pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} LYCANOR · Truth With Dare. All rights reserved.</p>
          <p>Admin-Managed Opportunities · Verified Skills · Unified Ecosystem</p>
        </div>
      </div>
    </footer>
  );
}
