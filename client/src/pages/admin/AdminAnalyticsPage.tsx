import { BarChartWeekly, HorizontalBars, LineChartSvg } from '../../components/ui/Charts.tsx';
import { PageHeader, StatCard } from '../../components/ui/Shared.tsx';

export function AdminAnalyticsPage() {
  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Platform Telemetry"
        title="System"
        accent="Analytics"
        subtitle="Monitor learner growth, daily activity, top courses, and regional distribution."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label="Registered Users" value="4,812" delta="+14%" spark={[2600, 3100, 3550, 4020, 4410, 4812]} />
        <StatCard label="Daily Active" value="1,340" delta="+9%" spark={[820, 940, 1020, 1140, 1260, 1340]} sparkColor="var(--success)" />
        <StatCard label="Completion Rate" value="76%" delta="+5%" spark={[62, 66, 68, 71, 74, 76]} sparkColor="var(--signal)" />
        <StatCard label="Assessments Taken" value="9.4k" delta="+21%" spark={[4.2, 5.1, 6.2, 7.1, 8.3, 9.4]} />
        <StatCard label="Avg Session" value="28m" delta="+2m" spark={[21, 22, 24, 25, 27, 28]} sparkColor="var(--success)" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-6 lg:col-span-2">
          <h2 className="font-display text-[26px] leading-tight mb-2">User Growth</h2>
          <LineChartSvg labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} values={[2400, 2950, 3420, 3890, 4340, 4812]} />
        </section>
        <section className="wasl-card-flat p-6">
          <h2 className="font-display text-[26px] leading-tight mb-2">Daily Activity (k)</h2>
          <BarChartWeekly
            unit="k"
            items={[
              { label: 'Mon', value: 1.2 },
              { label: 'Tue', value: 1.4 },
              { label: 'Wed', value: 1.3 },
              { label: 'Thu', value: 1.7 },
              { label: 'Fri', value: 1.5 },
              { label: 'Sat', value: 0.9 },
              { label: 'Sun', value: 0.8 },
            ]}
          />
        </section>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <section className="wasl-card-flat p-5">
          <h3 className="font-display text-[22px] mb-3">Content by Type</h3>
          <HorizontalBars items={[{ label: 'Courses', value: 38 }, { label: 'Shorts', value: 44 }, { label: 'Projects', value: 18 }]} />
        </section>
        <section className="wasl-card-flat p-5">
          <h3 className="font-display text-[22px] mb-3">Top Courses</h3>
          <HorizontalBars tone="success" items={[{ label: 'Responsive Web', value: 88 }, { label: 'React & TS', value: 76 }, { label: 'SQL Design', value: 64 }]} />
        </section>
        <section className="wasl-card-flat p-5">
          <h3 className="font-display text-[22px] mb-3">Traffic by Device</h3>
          <HorizontalBars tone="signal" items={[{ label: 'Desktop', value: 62 }, { label: 'Mobile', value: 31 }, { label: 'Tablet', value: 7 }]} />
        </section>
        <section className="wasl-card-flat p-5">
          <h3 className="font-display text-[22px] mb-3">Users by Region</h3>
          <HorizontalBars items={[{ label: 'Central Asia', value: 52 }, { label: 'MENA', value: 26 }, { label: 'Europe', value: 22 }]} />
        </section>
      </div>
    </div>
  );
}
