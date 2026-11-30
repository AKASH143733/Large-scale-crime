import { Award, BookOpen, Cpu, GraduationCap, ShieldAlert, Target, Users } from "lucide-react";

const TEAM_MEMBERS = [
  "Aishwarya B M",
  "Aishwarya H D",
  "Akash A Dubari",
  "Akash T K",
  "Akshata",
];

export default function AboutProjectPage() {
  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="glass-card-glow relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/35 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            <BookOpen className="h-3.5 w-3.5" />
            Academic Big Data Engineering Capstone
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Large-Scale Crime Data Processing &amp; Demand Forecasting
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
            Distributed Law Enforcement Analytics Using the Apache Hadoop Ecosystem.
          </p>
        </div>
      </div>

      {/* Domain & Objective */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-cyan-500/15 p-2.5 text-cyan-400">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Domain</p>
              <h3 className="font-display text-lg font-bold text-white">
                Big Data Technologies
              </h3>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            Designed around distributed storage (HDFS), cluster scheduling (YARN), batch &amp;
            SQL warehousing (MapReduce, Apache Pig, Apache Hive), NoSQL serving (Apache HBase),
            data ingestion (Apache Sqoop &amp; Flume), and distributed machine learning (Apache
            Spark &amp; Spark MLlib).
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-blue-500/15 p-2.5 text-blue-400">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Project Objective</p>
              <h3 className="font-display text-lg font-bold text-white">
                Distributed Law Enforcement Decision Support
              </h3>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            To develop a distributed crime analytics system capable of processing large-scale law
            enforcement datasets and forecasting crime demand.
          </p>
        </div>
      </div>

      {/* Team & Guide */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <Users className="h-5 w-5 text-cyan-400" />
            <h3 className="font-display text-base font-bold text-white">Project Team</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {TEAM_MEMBERS.map((member, idx) => (
              <div
                key={member}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/40 to-cyan-600/40 font-mono text-xs font-bold text-cyan-200">
                  0{idx + 1}
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-white">{member}</p>
                  <p className="text-[11px] text-slate-400">
                    B.E. · Computer Science and Engineering
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
              <GraduationCap className="h-5 w-5 text-emerald-400" />
              <h3 className="font-display text-base font-bold text-white">Project Guidance</h3>
            </div>
            <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <Award className="h-4 w-4" />
                <span>Project Guide</span>
              </div>
              <p className="font-display text-xl font-bold text-white">Kavya M</p>
              <p className="text-sm font-medium text-cyan-300">Assistant Professor</p>
              <p className="text-xs text-slate-300">
                Department of Computer Science and Engineering
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs text-slate-400 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
            <span>
              Demonstration Note: The interactive datasets, 500m spatial grid coordinates,
              ML forecasts, and benchmark scaling charts in this web platform use clearly
              labeled sample data unless a custom CSV dataset is uploaded.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
