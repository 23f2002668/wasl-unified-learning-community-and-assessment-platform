import { BarChartWeekly, HorizontalBars, LineChartSvg } from '../../components/ui/Charts.tsx';
import { PageHeader, StatCard } from '../../components/ui/Shared.tsx';

export function HrAnalyticsPage() {
  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Recruiting Intelligence"
        title="Hiring"
        accent="Analytics"
        subtitle="Understand source efficiency, funnel drop-offs, and department hiring velocity."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label="Applications" value="1,284" delta="+22%" spark={[620, 780, 910, 1020, 1140, 1284]} />
        <StatCard label="Offer Acceptance" value="88%" delta="+4%" spark={[74, 79, 82, 84, 86, 88]} sparkColor="var(--success)" />
        <StatCard label="Avg Time-to-Hire" value="19d" delta="-3d" spark={[29, 26, 24, 22, 21, 19]} sparkColor="var(--success)" />
        <StatCard label="Screen Pass Rate" value="48%" delta="+5%" spark={[35, 39, 41, 44, 46, 48]} sparkColor="var(--signal)" />
        <StatCard label="Active Sources" value="6" sub="tracked" spark={[3, 4, 4, 5, 6, 6]} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-6 lg:col-span-2">
          <h2 className="font-display text-[26px] leading-tight mb-2">Applications Over Time</h2>
          <LineChartSvg labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} values={[140, 185, 210, 225, 248, 276]} />
        </section>
        <section className="wasl-card-flat p-6">
          <h2 className="font-display text-[26px] leading-tight mb-2">Weekly Applicants</h2>
          <BarChartWeekly
            unit=""
            items={[
              { label: 'Mon', value: 24 },
              { label: 'Tue', value: 32 },
              { label: 'Wed', value: 28 },
              { label: 'Thu', value: 44 },
              { label: 'Fri', value: 36 },
              { label: 'Sat', value: 14 },
              { label: 'Sun', value: 11 },
            ]}
          />
        </section>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-6">
          <h2 className="font-display text-[24px] leading-tight mb-4">Applicants by Source</h2>
          <HorizontalBars
            items={[
              { label: 'WASL Talent Pool', value: 46 },
              { label: 'Employee Referrals', value: 22 },
              { label: 'University Partners', value: 18 },
              { label: 'Direct Careers Page', value: 14 },
            ]}
          />
        </section>
        <section className="wasl-card-flat p-6">
          <h2 className="font-display text-[24px] leading-tight mb-4">Applicants by Role</h2>
          <HorizontalBars
            tone="signal"
            maxValue={65}
            suffix=""
            items={[
              { label: 'Full-Stack Engineer', value: 61 },
              { label: 'Senior Frontend', value: 48 },
              { label: 'UI Systems Dev', value: 34 },
              { label: 'Data Analyst Intern', value: 27 },
            ]}
          />
        </section>
        <section className="wasl-card-flat p-6">
          <h2 className="font-display text-[24px] leading-tight mb-4">Hires by Department</h2>
          <HorizontalBars
            tone="success"
            maxValue={14}
            suffix=""
            items={[
              { label: 'Engineering', value: 12 },
              { label: 'Design & UI', value: 5 },
              { label: 'Analytics', value: 4 },
              { label: 'Quality', value: 3 },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
