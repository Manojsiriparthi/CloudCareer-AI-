import { Check } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'

const plans = [
  {
    name: 'Free',
    note: 'What you have now',
    features: ['Learning hub and all guided labs', 'Practice interview questions', 'Career roadmap and progress tracking', 'Keyword job matching'],
  },
  {
    name: 'Premium',
    note: 'Planned',
    features: [
      'Everything in Free',
      'AI resume report with suggested rewrites',
      'AI job description matching',
      'Generated interview questions for a role',
      'Roadmap based on your resume',
    ],
  },
]

export default function PremiumPage() {
  return (
    <>
      <PageHeader title="Premium Membership" description="Compare what's free today with what's planned." />
      <Alert>Premium isn't on sale. Prices haven't been set and this preview takes no payments.</Alert>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {plans.map((plan) => {
          const premium = plan.name === 'Premium'
          return (
            <section
              key={plan.name}
              aria-labelledby={`plan-${plan.name}`}
              className={`flex flex-col rounded-xl border bg-white p-6 ${premium ? 'border-accent-600' : 'border-slate-200'}`}
            >
              <div className="flex items-center justify-between">
                <h2 id={`plan-${plan.name}`} className="text-xl font-semibold">
                  {plan.name}
                </h2>
                <Badge tone={premium ? 'brand' : 'success'}>{plan.note}</Badge>
              </div>
              <ul className="my-6 space-y-3 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button disabled variant={premium ? 'primary' : 'secondary'} className="mt-auto w-full">
                {premium ? 'Not available yet' : 'Current plan'}
              </Button>
            </section>
          )
        })}
      </div>
    </>
  )
}
