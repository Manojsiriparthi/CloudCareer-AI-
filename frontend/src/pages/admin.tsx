import { ColumnChart } from '@/components/charts/column-chart'
import { AsyncContent } from '@/components/ui/async-content'
import { SampleBadge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/ui/page-header'
import { useAsync } from '@/hooks/use-async'
import { getSampleAdmin } from '@/services/catalog'

export default function AdminPage() {
  const state = useAsync(getSampleAdmin)
  return (
    <>
      <PageHeader
        title="Admin Dashboard"
        description="Layout preview. No real users or platform metrics are shown, and nothing here can be changed."
        aside={<SampleBadge />}
      />
      <AsyncContent state={state}>
        {({ tiles, signups, users }) => (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {tiles.map((t) => (
                <div key={t.label} className="rounded-xl border border-slate-200 bg-white p-5">
                  <dt className="text-sm text-slate-600">{t.label}</dt>
                  <dd className="mt-1 mb-2 text-2xl font-semibold">{t.value}</dd>
                  <dd>
                    <SampleBadge />
                  </dd>
                </div>
              ))}
            </dl>
            <div className="grid items-start gap-5 lg:grid-cols-2">
              <Card title="New users by month" aside={<SampleBadge />}>
                <ColumnChart title="New users by month" unit="users" data={signups} />
              </Card>
              <Card title="Users" aside={<SampleBadge />}>
                {/* Focusable so keyboard users can scroll the table on small screens. */}
                {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
                <div role="region" aria-label="Users table" tabIndex={0} className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="border-b border-slate-200 text-slate-600">
                      <tr>
                        {['Name', 'Email', 'Plan', 'Status'].map((h) => (
                          <th key={h} scope="col" className="py-2 pr-4 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.email} className="border-b border-slate-100">
                          <td className="py-2.5 pr-4 font-medium">{u.name}</td>
                          <td className="py-2.5 pr-4">{u.email}</td>
                          <td className="py-2.5 pr-4">{u.plan}</td>
                          <td className="py-2.5 pr-4">{u.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        )}
      </AsyncContent>
    </>
  )
}
