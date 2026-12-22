'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { ServiceDepartment } from '@/data/services-catalog';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ServiceEnquiryForm } from '@/components/services/ServiceEnquiryForm';

export function ServicesDirectoryClient({
  departments,
  defaultContactName,
  defaultContactEmail,
  defaultCompanyName,
}: {
  departments: ServiceDepartment[];
  defaultContactName: string;
  defaultContactEmail: string;
  defaultCompanyName: string;
}) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'featured'>('all');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(departments[0]?.slug ?? null);
  const [selectedEnquirySlug, setSelectedEnquirySlug] = useState<string>(
    departments[0]?.slug ?? 'software-engineering'
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return departments.filter((dept) => {
      if (filterMode === 'featured' && !dept.isFeatured) return false;
      if (!q) return true;
      if (dept.name.toLowerCase().includes(q) || dept.description.toLowerCase().includes(q)) {
        return true;
      }
      return dept.groups.some(
        (g) =>
          g.groupName.toLowerCase().includes(q) ||
          g.items.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [departments, filterMode, query]);

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end">
        <div>
          <Badge tone="olive">15 Specialised Divisions · Managed Delivery</Badge>
          <h1 className="mt-2 text-3xl font-bold text-dark">LYCANOR Services Directory</h1>
          <p className="mt-2 max-w-2xl text-sm text-grey">
            Every engagement is scoped, staffed manually by LYCANOR administrators, and delivered
            under strict quality assurance. Expand any department to inspect subservices or open
            its dedicated detail page.
          </p>
        </div>
        <a
          href="#enquiry"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-forest px-5 text-sm font-medium text-white hover:opacity-92"
        >
          Submit Service Enquiry
        </a>
      </div>

      {/* Search & Filter */}
      <search className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="service-search" className="visually-hidden">
            Search services and capabilities
          </label>
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all 15 departments and 200+ subservices (e.g. RAG, Flutter, OWASP, ERP)..."
            className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface pl-10 pr-4 text-sm text-dark"
          />
          <Search
            className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-grey"
            aria-hidden="true"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            aria-pressed={filterMode === 'all'}
            className={`min-h-12 rounded-xl border px-4 text-sm font-medium cursor-pointer ${
              filterMode === 'all'
                ? 'border-forest bg-forest text-white'
                : 'border-border-subtle bg-surface text-dark'
            }`}
          >
            All (15)
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('featured')}
            aria-pressed={filterMode === 'featured'}
            className={`min-h-12 rounded-xl border px-4 text-sm font-medium cursor-pointer ${
              filterMode === 'featured'
                ? 'border-forest bg-forest text-white'
                : 'border-border-subtle bg-surface text-dark'
            }`}
          >
            Featured
          </button>
        </div>
      </search>

      {/* Expandable Department Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((dept) => {
          const isOpen = expandedSlug === dept.slug || query.trim().length > 1;
          const totalItems = dept.groups.reduce((acc, g) => acc + g.items.length, 0);

          return (
            <Card key={dept.slug} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-grey">
                      DEPARTMENT {String(dept.departmentNumber).padStart(2, '0')}
                    </span>
                    <h2 className="mt-1 text-lg font-semibold text-dark">{dept.name}</h2>
                  </div>
                  <Badge tone="neutral">{totalItems} services</Badge>
                </div>
                <p className="mt-2 text-sm text-grey">{dept.description}</p>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-border-subtle pt-4">
                    {dept.groups.map((grp) => (
                      <div key={grp.groupName}>
                        <p className="text-xs font-semibold uppercase tracking-wide text-olive">
                          {grp.groupName}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {grp.items.map((item) => (
                            <span
                              key={item}
                              className="rounded-lg bg-cream px-2.5 py-1 text-xs text-dark border border-border-subtle/70"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedSlug(isOpen ? null : dept.slug)}
                  className="inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-forest hover:underline cursor-pointer"
                >
                  {isOpen ? (
                    <>
                      Hide subservices <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      View subservices <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <a
                    href="#enquiry"
                    onClick={() => setSelectedEnquirySlug(dept.slug)}
                    className="inline-flex min-h-9 items-center rounded-lg border border-border-subtle px-3 text-xs font-medium text-dark hover:bg-sage/60"
                  >
                    Enquire
                  </a>
                  <Link
                    href={`/services/${dept.slug}`}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-forest px-3 text-xs font-medium text-white"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Service Enquiry Section */}
      <section id="enquiry" className="scroll-mt-24 pt-4">
        <ServiceEnquiryForm
          key={selectedEnquirySlug}
          departments={departments}
          initialDepartmentSlug={selectedEnquirySlug}
          defaultContactName={defaultContactName}
          defaultContactEmail={defaultContactEmail}
          defaultCompanyName={defaultCompanyName}
        />
      </section>
    </div>
  );
}
