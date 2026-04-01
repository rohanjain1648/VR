import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import {
  ChartContainer, ChartTooltip, ChartTooltipContent,
} from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft, TrendingDown, Clock, Play, Brain, Activity, Heart,
} from 'lucide-react';

const STORAGE_KEY = 'nutrialvr_sessions';

interface SessionRecord {
  scene: string;
  startTime: number;
  endTime?: number;
  preStress?: number;
  postStress?: number;
  prePain?: number;
  postPain?: number;
}

function getStoredSessions(): SessionRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function formatDuration(ms: number): string {
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return '<1 min';
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

const CHART_COLORS = [
  'hsl(165 60% 45%)',  // primary
  'hsl(200 65% 35%)',  // secondary
  'hsl(32 90% 55%)',   // accent
  'hsl(270 40% 50%)',  // mountain
  'hsl(0 65% 50%)',    // destructive
  'hsl(145 50% 35%)',  // forest
];

const stressChartConfig = {
  preStress: { label: 'Pre-Session Stress', color: 'hsl(0 65% 50%)' },
  postStress: { label: 'Post-Session Stress', color: 'hsl(165 60% 45%)' },
};

const painChartConfig = {
  prePain: { label: 'Pre-Session Pain', color: 'hsl(32 90% 55%)' },
  postPain: { label: 'Post-Session Pain', color: 'hsl(200 65% 35%)' },
};

const durationChartConfig = {
  duration: { label: 'Duration (min)', color: 'hsl(165 60% 45%)' },
};

const sceneChartConfig = {
  count: { label: 'Sessions', color: 'hsl(165 60% 45%)' },
};

export default function Analytics() {
  const navigate = useNavigate();
  const sessions = useMemo(getStoredSessions, []);

  const totalSessions = sessions.length;
  const totalTime = sessions.reduce((a, s) => a + ((s.endTime || s.startTime) - s.startTime), 0);

  const ratedSessions = sessions.filter(s => s.preStress != null && s.postStress != null);
  const avgStressReduction = ratedSessions.length > 0
    ? ratedSessions.reduce((a, s) => a + ((s.preStress! - s.postStress!) / s.preStress!) * 100, 0) / ratedSessions.length
    : 0;

  const painRatedSessions = sessions.filter(s => s.prePain != null && s.postPain != null);
  const avgPainReduction = painRatedSessions.length > 0
    ? painRatedSessions.reduce((a, s) => a + ((s.prePain! - s.postPain!) / s.prePain!) * 100, 0) / painRatedSessions.length
    : 0;

  // Stress/Pain trend data
  const trendData = sessions.map((s, i) => ({
    session: `#${i + 1}`,
    date: new Date(s.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    preStress: s.preStress ?? null,
    postStress: s.postStress ?? null,
    prePain: s.prePain ?? null,
    postPain: s.postPain ?? null,
    duration: Math.round(((s.endTime || s.startTime) - s.startTime) / 60000),
  }));

  // Scene distribution
  const sceneCounts = sessions.reduce((acc, s) => {
    acc[s.scene] = (acc[s.scene] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const sceneData = Object.entries(sceneCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const isEmpty = sessions.length === 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-border/50 glass sticky top-0 z-10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Session Analytics</h1>
            <p className="text-xs text-muted-foreground">Track your therapeutic progress over time</p>
          </div>
        </div>
      </motion.header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {isEmpty ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <Activity className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-foreground mb-2">No sessions yet</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Complete your first VR therapy session and rate your stress and pain levels to see analytics here.
            </p>
            <Button onClick={() => navigate('/')} className="gap-2">
              <Play className="h-4 w-4" /> Start a Session
            </Button>
          </motion.div>
        ) : (
          <>
            {/* Summary Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
            >
              <Card className="bg-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Play className="h-4 w-4 text-primary" />
                    <span className="text-xs text-muted-foreground">Total Sessions</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{totalSessions}</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-secondary" />
                    <span className="text-xs text-muted-foreground">Total Time</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{formatDuration(totalTime)}</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="h-4 w-4 text-primary" />
                    <span className="text-xs text-muted-foreground">Stress ↓</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {ratedSessions.length > 0 ? `${Math.round(avgStressReduction)}%` : '—'}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="h-4 w-4 text-accent" />
                    <span className="text-xs text-muted-foreground">Pain ↓</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {painRatedSessions.length > 0 ? `${Math.round(avgPainReduction)}%` : '—'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Stress Trend */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="bg-card border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingDown className="h-4 w-4 text-primary" />
                    Stress Levels Over Time
                  </CardTitle>
                  <CardDescription>Pre vs post-session stress ratings (1-10)</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={stressChartConfig} className="h-[250px] w-full">
                    <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="stressPre" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(0 65% 50%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(0 65% 50%)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="stressPost" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(165 60% 45%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(165 60% 45%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 18%)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area type="monotone" dataKey="preStress" stroke="hsl(0 65% 50%)" fill="url(#stressPre)" strokeWidth={2} connectNulls />
                      <Area type="monotone" dataKey="postStress" stroke="hsl(165 60% 45%)" fill="url(#stressPost)" strokeWidth={2} connectNulls />
                    </AreaChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Pain Trend */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <Card className="bg-card border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Heart className="h-4 w-4 text-accent" />
                    Pain Levels Over Time
                  </CardTitle>
                  <CardDescription>Pre vs post-session pain ratings (1-10)</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={painChartConfig} className="h-[250px] w-full">
                    <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 18%)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="monotone" dataKey="prePain" stroke="hsl(32 90% 55%)" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                      <Line type="monotone" dataKey="postPain" stroke="hsl(200 65% 35%)" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                    </LineChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Duration + Scene Distribution */}
            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="bg-card border-border/50 h-full">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Clock className="h-4 w-4 text-secondary" />
                      Session Duration
                    </CardTitle>
                    <CardDescription>Time spent per session (minutes)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={durationChartConfig} className="h-[200px] w-full">
                      <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 18%)" />
                        <XAxis dataKey="session" tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
                        <YAxis tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="duration" fill="hsl(165 60% 45%)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <Card className="bg-card border-border/50 h-full">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Activity className="h-4 w-4 text-primary" />
                      Scene Distribution
                    </CardTitle>
                    <CardDescription>Most used environments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {sceneData.length > 0 ? (
                      <ChartContainer config={sceneChartConfig} className="h-[200px] w-full">
                        <PieChart>
                          <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                          <Pie
                            data={sceneData}
                            dataKey="count"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {sceneData.map((_, i) => (
                              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ChartContainer>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">No data yet</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Session History */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="bg-card border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Session History</CardTitle>
                  <CardDescription>All recorded sessions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar">
                    {sessions.slice().reverse().map((s, i) => {
                      const dur = (s.endTime || s.startTime) - s.startTime;
                      const stressChange = s.preStress != null && s.postStress != null
                        ? s.postStress - s.preStress : null;
                      return (
                        <div key={i} className="flex items-center justify-between bg-muted/30 rounded-lg px-4 py-3 text-sm">
                          <div>
                            <span className="text-foreground font-medium">{s.scene}</span>
                            <span className="text-muted-foreground ml-2 text-xs">
                              {new Date(s.startTime).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="text-muted-foreground">{formatDuration(dur)}</span>
                            {stressChange !== null && (
                              <span className={stressChange <= 0 ? 'text-primary' : 'text-destructive'}>
                                Stress {stressChange <= 0 ? '↓' : '↑'}{Math.abs(stressChange)}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </main>
    </div>
  );
}
