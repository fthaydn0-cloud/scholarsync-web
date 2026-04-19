"use client";

import { useAppStore } from "@/store/useAppStore";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, Legend } from "recharts";
import { CheckCircle2, AlertCircle, Clock } from "lucide-react";

const COLORS = ['#22c55e', '#3b82f6', '#f97316'];

export default function Analytics() {
  const tasks = useAppStore(state => state.tasks);
  const currentUser = useAppStore(state => state.currentUser);
  const users = useAppStore(state => state.users);

  if (!currentUser) return null;

  const partnerInfo = users.find(u => u.id === currentUser.partnerId);

  // Group tasks for stats
  const calculateStats = (userId: string) => {
    const userTasks = tasks.filter(t => t.ownerId === userId);
    const completed = userTasks.filter(t => t.status === "Completed").length;
    const inProgress = userTasks.filter(t => t.status === "In Progress").length;
    const pending = userTasks.filter(t => t.status === "Pending").length;
    
    const pieData = [
      { name: "Tamamlanan", value: completed },
      { name: "Devam Eden", value: inProgress },
      { name: "Bekleyen", value: pending },
    ];

    const isAllZero = completed === 0 && inProgress === 0 && pending === 0;

    return { completed, inProgress, pending, total: userTasks.length, pieData, isAllZero };
  };

  const myStats = calculateStats(currentUser.id);
  const partnerStats = calculateStats(currentUser.partnerId);

  const barData = [
    { name: "Tamamlanan", [currentUser.name]: myStats.completed, [partnerInfo?.name || "Partner"]: partnerStats.completed },
    { name: "Devam Eden", [currentUser.name]: myStats.inProgress, [partnerInfo?.name || "Partner"]: partnerStats.inProgress },
    { name: "Bekleyen", [currentUser.name]: myStats.pending, [partnerInfo?.name || "Partner"]: partnerStats.pending },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* My Performance Card */}
        <div className="bg-card border border-border p-6 rounded-2xl shadow-lg">
          <h2 className="text-lg font-bold text-card-foreground mb-6">{currentUser.name} Karnesi</h2>
          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="h-48 w-full lg:w-1/2">
              {myStats.isAllZero ? (
                <div className="h-full flex items-center justify-center text-secondary-foreground/50 text-sm">Veri Yok</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={myStats.pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {myStats.pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }} itemStyle={{ color: 'hsl(var(--foreground))' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="lg:w-1/2 space-y-4 w-full">
              <div className="flex justify-between items-center p-3 bg-success/10 rounded-xl border border-success/20">
                <div className="flex items-center text-success"><CheckCircle2 size={16} className="mr-2"/> Tamamlanan</div>
                <span className="font-bold text-success">{myStats.completed}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <div className="flex items-center text-blue-500"><Clock size={16} className="mr-2"/> Devam Eden</div>
                <span className="font-bold text-blue-500">{myStats.inProgress}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-500/10 rounded-xl border border-orange-500/20">
                <div className="flex items-center text-orange-500"><AlertCircle size={16} className="mr-2"/> Bekleyen</div>
                <span className="font-bold text-orange-500">{myStats.pending}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Partner Performance Card */}
        <div className="bg-card border border-border p-6 rounded-2xl shadow-lg">
          <h2 className="text-lg font-bold text-card-foreground mb-6">{partnerInfo?.name} Karnesi</h2>
          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="h-48 w-full lg:w-1/2">
              {partnerStats.isAllZero ? (
                <div className="h-full flex items-center justify-center text-secondary-foreground/50 text-sm">Veri Yok</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={partnerStats.pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {partnerStats.pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} opacity={0.8} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }} itemStyle={{ color: 'hsl(var(--foreground))' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="lg:w-1/2 space-y-4 w-full">
              <div className="flex justify-between items-center p-3 bg-background rounded-xl border border-border/50">
                <div className="text-secondary-foreground text-sm">Toplam Görev</div>
                <span className="font-bold text-foreground">{partnerStats.total}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-background rounded-xl border border-border/50">
                <div className="text-secondary-foreground text-sm">Başarı Oranı</div>
                <span className="font-bold text-success">
                  {partnerStats.total > 0 ? Math.round((partnerStats.completed / partnerStats.total) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="bg-card border border-border p-6 rounded-2xl shadow-lg h-80">
        <h2 className="text-lg font-bold text-card-foreground mb-6">Karşılaştırmalı Çalışma Analizi</h2>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 20 }}>
            <XAxis dataKey="name" stroke="hsl(var(--secondary-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--secondary-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
            <RechartsTooltip 
              contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
              itemStyle={{ color: 'hsl(var(--foreground))' }}
              cursor={{ fill: 'hsl(var(--secondary))', opacity: 0.2 }}
            />
            <Legend wrapperStyle={{ bottom: 0, fontSize: '12px', color: 'hsl(var(--foreground))' }} />
            <Bar dataKey={currentUser.name} fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
            <Bar dataKey={partnerInfo?.name || "Partner"} fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
