import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SERVICE_DEPARTMENTS } from '@/data/services-catalog';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { ServiceEnquiryForm } from '@/components/services/ServiceEnquiryForm';
import { getCurrentUserContext } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function ServiceDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const dept = SERVICE_DEPARTMENTS.find((d) => d.slug === slug);
  if (!dept) notFound();

  const ctx = await getCurrentUserContext();

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All 15 Service Divisions
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Badge tone="terracotta">
              DEPARTMENT {String(dept.departmentNumber).padStart(2, '0')}
            </Badge>
            {dept.isFeatured && <Badge tone="olive">Featured Division</Badge>}
          </div>
          <h1 className="mt-2 text-3xl font-bold text-dark">{dept.name}</h1>
          <p className="mt-2 max-w-3xl text-base text-grey">{dept.description}</p>
        </div>

        {dept.deliveryNotes && (
          <Alert tone="warning" title="Authorisation & Scope Policy">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              {dept.deliveryNotes}
            </span>
          </Alert>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-xl font-semibold text-dark">Capabilities &amp; Subservices</h2>
            {dept.groups.map((grp) => (
              <Card key={grp.groupName}>
                <h3 className="text-base font-semibold text-forest">{grp.groupName}</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {grp.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-lg bg-cream px-3 py-2 text-sm text-dark border border-border-subtle/70"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-5">
            <ServiceEnquiryForm
              departments={SERVICE_DEPARTMENTS}
              initialDepartmentSlug={dept.slug}
              defaultContactName={ctx.company?.contact_person || ctx.profile?.full_name || ''}
              defaultContactEmail={ctx.company?.business_email || ctx.email || ''}
              defaultCompanyName={ctx.company?.company_name || ''}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
