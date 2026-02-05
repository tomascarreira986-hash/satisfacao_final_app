import { Link } from "wouter";
import { useFeedbackStats, useFeedbackList } from "@/hooks/use-feedback";
import { StatsChart } from "@/components/StatsChart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Download, FileText, Activity, Users, ThumbsUp, ThumbsDown } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading, error: statsError } = useFeedbackStats();
  const { data: list, isLoading: listLoading } = useFeedbackList();

  const handleExport = (type: 'csv' | 'txt') => {
    // We use a direct link to trigger the download with session cookie
    const link = document.createElement('a');
    link.href = `/api/export/${type}`;
    link.download = `feedback_export.${type}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (statsError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Access Denied or Error</h2>
        <p className="text-slate-500">Please login again.</p>
        <Link href="/admin_2026">
          <Button>Back to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExport('txt')}>
              <FileText className="w-4 h-4 mr-2" /> TXT
            </Button>
            <Button size="sm" onClick={() => handleExport('csv')}>
              <Download className="w-4 h-4 mr-2" /> CSV
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard 
            title="Total Responses" 
            value={stats?.total} 
            icon={Users} 
            loading={statsLoading} 
            className="border-l-4 border-l-blue-500"
          />
          <KpiCard 
            title="Very Satisfied" 
            value={stats?.byType.very_satisfied} 
            icon={ThumbsUp} 
            loading={statsLoading}
            className="border-l-4 border-l-green-500"
            subtext={`${stats?.byTypePercentage.very_satisfied || 0}%`}
          />
          <KpiCard 
            title="Satisfied" 
            value={stats?.byType.satisfied} 
            icon={ThumbsUp} 
            loading={statsLoading}
            className="border-l-4 border-l-yellow-500"
            subtext={`${stats?.byTypePercentage.satisfied || 0}%`}
          />
          <KpiCard 
            title="Unsatisfied" 
            value={stats?.byType.unsatisfied} 
            icon={ThumbsDown} 
            loading={statsLoading}
            className="border-l-4 border-l-red-500"
            subtext={`${stats?.byTypePercentage.unsatisfied || 0}%`}
          />
        </div>

        {/* Charts */}
        {statsLoading ? (
          <Skeleton className="h-[350px] w-full rounded-xl" />
        ) : stats && (
          <StatsChart data={stats} />
        )}

        {/* Recent Feed Table */}
        <Card className="shadow-lg border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest feedback submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {listLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : (
              <div className="relative overflow-x-auto rounded-lg border">
                <table className="w-full text-sm text-left text-slate-500">
                  <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                    <tr>
                      <th className="px-6 py-3">Time</th>
                      <th className="px-6 py-3">Experience</th>
                      <th className="px-6 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list?.slice(0, 10).map((item) => (
                      <tr key={item.id} className="bg-white border-b hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                          {format(new Date(item.createdAt), 'MMM dd, yyyy HH:mm')}
                        </td>
                        <td className="px-6 py-4">
                          <Badge satisfaction={item.satisfaction} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Recorded
                          </span>
                        </td>
                      </tr>
                    ))}
                    {!list?.length && (
                      <tr>
                        <td colSpan={3} className="px-6 py-8 text-center text-slate-400">
                          No feedback recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, loading, className, subtext }: any) {
  return (
    <Card className={`shadow-md hover:shadow-lg transition-shadow ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="flex items-end gap-2">
            <div className="text-2xl font-bold">{value || 0}</div>
            {subtext && <div className="text-xs text-muted-foreground mb-1">{subtext}</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Badge({ satisfaction }: { satisfaction: string }) {
  const config = {
    very_satisfied: { bg: 'bg-green-100', text: 'text-green-800', label: 'Very Satisfied', emoji: '😃' },
    satisfied: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Satisfied', emoji: '🙂' },
    unsatisfied: { bg: 'bg-red-100', text: 'text-red-800', label: 'Unsatisfied', emoji: '😔' },
  }[satisfaction] || { bg: 'bg-gray-100', text: 'text-gray-800', label: satisfaction, emoji: '?' };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
      <span>{config.emoji}</span>
      {config.label}
    </span>
  );
}
