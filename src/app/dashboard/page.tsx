'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { getFirestoreEmployees, subscribeToReviews } from '@/lib/firestore';
import { Employee, Review } from '@/lib/types';
import { calculateRankings, getOverallStats, calculateMonthlyStats } from '@/lib/stats';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';

export default function DashboardPage() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [activeTab, setActiveTab] = useState<'ranking' | 'analytics'>('ranking');
  
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: () => void;

    const initDashboard = async () => {
      setDataLoading(true);
      try {
        const empData = await getFirestoreEmployees();
        setEmployees(empData);
        
        // Subscribe to reviews in real-time
        unsubscribe = subscribeToReviews((revData) => {
          setReviews(revData);
          setDataLoading(false);
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setDataLoading(false);
      }
    };

    initDashboard();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Process chart data
  const chartData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((m, index) => {
      const monthNum = index + 1;
      const dataPoint: any = { name: m };
      
      employees.forEach(emp => {
        const stats = calculateMonthlyStats(reviews, emp, monthNum, selectedYear);
        if (stats) {
          dataPoint[emp.name] = stats.averageRating;
        }
      });
      
      return dataPoint;
    });
  }, [reviews, employees, selectedYear]);

  if (dataLoading) {
    return (
      <div className="min-h-screen bg-grey-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const yearlyStats = getOverallStats(reviews, selectedYear, employees.length);
  const rankings = calculateRankings(reviews, employees, selectedYear, selectedMonth);
  
  const bestEmployee = rankings.length > 0 ? rankings[0] : null;

  const monthNames = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const monthReviews = reviews.filter(r => {
    const d = new Date(r.createdAt);
    return d.getMonth() + 1 === selectedMonth && d.getFullYear() === selectedYear;
  });

  const getMetricRate = (field: keyof Review) => {
    if (monthReviews.length === 0) return 0;
    const yesCount = monthReviews.filter(r => r[field] === true).length;
    return Math.round((yesCount / monthReviews.length) * 100);
  };

  const explanationRate = getMetricRate('carExplanation');
  const transparencyRate = getMetricRate('transparency');
  const serviceRate = getMetricRate('serviceSpeed');

  return (
    <div className="min-h-screen bg-grey-50 py-16 md:py-24 px-8 md:px-16">
      <div className="max-w-[1600px] mx-auto space-y-16">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 text-right">
             <div className="flex items-center justify-end gap-3 mb-2">
                <div className="px-3 py-1 bg-primary-500/10 border border-primary-500/20 rounded-full text-xs font-bold text-primary-500 uppercase tracking-widest animate-pulse-glow">
                  Performance Analysis
                </div>
             </div>
            <h1 className="text-5xl font-black text-white tracking-tighter uppercase">لوحة تحكم <span className="text-primary-500 neon-text-glow">AUTOMASTER</span></h1>
            <p className="text-grey-500 text-lg font-medium opacity-60">تحليل أداء الموظفين ورضا العملاء في الوقت الفعلي</p>
          </div>
          
          <div className="flex gap-3 bg-grey-100/50 backdrop-blur-xl p-2 rounded-2xl border border-white/5">
            <select 
              className="bg-transparent text-white px-4 py-2 outline-none cursor-pointer font-bold"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
            >
              {monthNames.map((m, i) => (
                <option key={i} value={i + 1} className="bg-grey-100">{m}</option>
              ))}
            </select>
            <select 
              className="bg-transparent text-white px-4 py-2 outline-none cursor-pointer font-bold"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
            >
              {[2024, 2025, 2026].map(y => (
                <option key={y} value={y} className="bg-grey-100">{y}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Accolades & Stats */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
           {/* Best Employee Card */}
           <div className="md:col-span-4 bg-grey-100 p-8 rounded-[2.5rem] border-2 border-white/5 relative overflow-hidden group gold-glow flex flex-col justify-between min-h-[300px]">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-gold-400/10 rounded-full blur-[80px] group-hover:bg-gold-400/20 transition-all opacity-40"></div>
              <div>
                <div className="flex justify-between items-start flex-row-reverse mb-6">
                  <div className="text-5xl text-gold-400 animate-bounce">🏆</div>
                  <div className="text-right">
                    <p className="text-xs font-black text-white/30 uppercase tracking-widest mb-1">موظف الشهر</p>
                    <h2 className="text-2xl font-black text-white gold-text-glow">{monthNames[selectedMonth-1]} {selectedYear}</h2>
                  </div>
                </div>
                
                {bestEmployee ? (
                  <div className="space-y-4 text-right">
                    <div className="relative inline-block mt-2">
                       <div className="absolute -left-4 top-0 bottom-0 w-1 bg-[#68c94f] rounded-full shadow-[0_0_10px_#68c94f]"></div>
                       <div className="bg-black/40 backdrop-blur-md py-3 px-6 rounded-2xl border border-white/10 shadow-2xl">
                         <h3 className="text-4xl font-black text-white tracking-tight" style={{ textShadow: '0 0 20px rgba(0,0,0,1)' }}>{bestEmployee.employeeName}</h3>
                         <p className="text-[#68c94f] font-black uppercase text-[10px] tracking-[0.3em] mt-1">Certified Sales Expert</p>
                       </div>
                    </div>
                    <div className="flex items-center justify-end gap-3 bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-md">
                       <div>
                         <p className="text-xs font-black text-white/20 uppercase text-left">Rating</p>
                         <p className="text-2xl font-black text-gold-400">{bestEmployee.averageRating.toFixed(1)} ⭐</p>
                       </div>
                       <div className="w-[1px] h-10 bg-white/10" />
                       <div className="text-right">
                         <p className="text-xs font-black text-white/20 uppercase">Reviews</p>
                         <p className="text-2xl font-black text-white">{bestEmployee.totalReviews}</p>
                       </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-white/20 font-bold text-center py-10 italic">لا توجد بيانات متاحة لهذا الشهر</p>
                )}
              </div>
              <button className="btn-secondary-neon w-full mt-6">تحميل الشهادة</button>
           </div>

           {/* Metrics Graph/Cards */}
            <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Performance Chart */}
              <div className="md:col-span-2 bg-grey-100 p-8 rounded-[2.5rem] border border-white/5 relative h-[400px]">
                <div className="flex justify-between items-center mb-6 flex-row-reverse">
                  <h3 className="text-xl font-black text-white">تحليل الأداء الشهري ({selectedYear})</h3>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-primary-500 rounded-full"></div>
                    <span className="text-xs text-white/40 font-bold">متوسط التقييم</span>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height="80%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="rgba(255,255,255,0.3)" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.3)" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                      domain={[0, 5]}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(18,18,18,0.95)', 
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '16px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                      }}
                      itemStyle={{ color: '#68c94f' }}
                    />
                    <Legend />
                    {employees.map((emp, i) => (
                      <Line 
                        key={emp.id}
                        type="monotone" 
                        dataKey={emp.name} 
                        stroke={i === 0 ? '#68c94f' : i === 1 ? '#3b82f6' : i === 2 ? '#f59e0b' : '#ef4444'} 
                        strokeWidth={4}
                        dot={{ r: 4, fill: '#111', strokeWidth: 2 }}
                        activeDot={{ r: 8, strokeWidth: 0 }}
                        animationDuration={2000}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-grey-100 p-8 rounded-[2.5rem] border border-white/5 group hover:border-primary-500/30 transition-all relative overflow-hidden">
                <div className="absolute top-0 left-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity text-5xl">📈</div>
                <p className="text-grey-500 text-xs font-black uppercase tracking-[0.2em] mb-4 text-right">معدل وضوح الشرح</p>
                <div className="flex items-end justify-between flex-row-reverse mb-6">
                  <h3 className="text-5xl font-black text-white">{explanationRate}<span className="text-primary-500 text-3xl">%</span></h3>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-500 neon-glow transition-all duration-1000" style={{ width: `${explanationRate}%` }} />
                </div>
              </div>

              <div className="bg-grey-100 p-8 rounded-[2.5rem] border border-white/5 group hover:border-primary-500/30 transition-all relative overflow-hidden flex-1">
                <div className="absolute top-0 left-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity text-5xl">⚡</div>
                <p className="text-grey-500 text-xs font-black uppercase tracking-[0.2em] mb-4 text-right">سرعة الخدمة</p>
                <div className="flex items-end justify-between flex-row-reverse mb-6">
                  <h3 className="text-5xl font-black text-white">{serviceRate}<span className="text-primary-500 text-3xl">%</span></h3>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-500 neon-glow transition-all duration-1000" style={{ width: `${serviceRate}%` }} />
                </div>
              </div>

              <div className="bg-primary-500 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-[0_20px_50px_rgba(212,175,55,0.3)]">
                <div className="absolute -right-4 -top-4 text-8xl opacity-10 group-hover:scale-110 transition-transform">⭐</div>
                <p className="text-black/50 text-xs font-black uppercase tracking-[0.2em] mb-2 text-right">التقييم العام</p>
                <h3 className="text-6xl font-black text-black text-right">{yearlyStats.avgRating.toFixed(1)}</h3>
                <p className="text-black/40 text-xs font-bold text-right uppercase mt-2 tracking-widest">مبني على {yearlyStats.totalReviews} تقييم</p>
              </div>
           </div>
        </div>

        {/* Dynamic Content Tabs */}
        <div className="space-y-8">
          <div className="flex border-b-2 border-white/5 gap-12 justify-end px-4">
             <button 
              onClick={() => setActiveTab('analytics')}
              className={`pb-4 text-sm font-black uppercase tracking-[0.2em] border-b-4 transition-all relative ${activeTab === 'analytics' ? 'text-primary-500 border-primary-500 neon-text-glow' : 'text-grey-500 border-transparent opacity-40 hover:opacity-100'}`}
            >
              الآراء والمقترحات
            </button>
            <button 
              onClick={() => setActiveTab('ranking')}
              className={`pb-4 text-sm font-black uppercase tracking-[0.2em] border-b-4 transition-all relative ${activeTab === 'ranking' ? 'text-primary-500 border-primary-500 neon-text-glow' : 'text-grey-500 border-transparent opacity-40 hover:opacity-100'}`}
            >
              ترتيب الموظفين
            </button>
          </div>

          {activeTab === 'ranking' ? (
            <div className="bg-grey-100/40 backdrop-blur-2xl rounded-[3rem] border border-white/5 overflow-hidden animate-fadeIn shadow-2xl">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-white/5 text-white/20 uppercase text-[10px] font-black tracking-[0.3em]">
                    <th className="px-10 py-8 text-center">الحالة</th>
                    <th className="px-10 py-8 text-center">التقييمات</th>
                    <th className="px-10 py-8 text-center">الاستقبال</th>
                    <th className="px-10 py-8 text-right">الموظف</th>
                    <th className="px-10 py-8 text-right w-24">الرتبة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {rankings.map((rank) => (
                    <tr key={rank.employeeId} className="hover:bg-white/5 transition-all group">
                      <td className="px-10 py-8">
                        <div className="flex justify-center">
                          <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${rank.averageRating >= 4.5 ? 'bg-primary-500/10 text-primary-500 neon-glow' : 'bg-white/5 text-white/40'}`}>
                            {rank.averageRating >= 4.5 ? 'Elite Performer' : 'Stable Performance'}
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-8 text-center">
                        <span className="text-xl font-black text-white">{rank.totalReviews}</span>
                        <span className="block text-[10px] text-white/20 font-bold uppercase mt-1">Samples</span>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex items-center justify-center gap-3">
                          <span className="text-white font-black text-3xl tabular-nums">{rank.averageRating.toFixed(1)}</span>
                          <span className="text-primary-500 text-xl">⭐</span>
                        </div>
                      </td>
                      <td className="px-10 py-8 text-right">
                        <div className="flex items-center justify-end gap-6">
                          <div className="text-right">
                            <div className="flex items-center justify-end gap-3 mb-1">
                              <div className="font-black text-white text-2xl tracking-tight" style={{ textShadow: '0 2px 10px rgba(0,0,0,1)' }}>{rank.employeeName}</div>
                              <div className="w-2 h-2 bg-[#68c94f] rounded-full shadow-[0_0_8px_#68c94f]"></div>
                            </div>
                            <div className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] bg-white/5 py-1 px-3 rounded-full inline-block">Consultant Stars</div>
                          </div>
                          <div className="w-16 h-16 rounded-2xl bg-[#0B0B0B] border border-white/10 flex items-center justify-center text-3xl group-hover:border-[#68c94f]/50 group-hover:scale-105 transition-all shadow-xl">👤</div>
                        </div>
                      </td>
                      <td className="px-10 py-8 text-right">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-2xl mr-auto ${
                          rank.rank === 1 ? 'bg-primary-500 text-black neon-glow' : 'bg-white/5 text-white/60'
                        }`}>
                          {rank.rank}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {rankings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-32">
                         <div className="text-white/10 text-6xl mb-4">🔍</div>
                         <p className="text-white/20 font-black uppercase tracking-[0.2em] text-sm">لا توجد بيانات مسجلة في هذا النطاق الزمني</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
              {monthReviews.filter(r => r.likedMost || r.improvement).map((review) => (
                <div key={review.id} className="bg-grey-100/50 backdrop-blur-3xl p-10 rounded-[3rem] border border-white/5 space-y-6 text-right group hover:border-primary-500/20 transition-all card-glow relative overflow-hidden">
                  <div className="flex justify-between items-start flex-row-reverse border-b border-white/5 pb-6">
                    <div className="flex items-center gap-4 flex-row-reverse">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-2xl">👤</div>
                      <div>
                        <div className="font-black text-white text-xl">{review.firstName} {review.lastName}</div>
                        <div className="text-white/30 text-xs font-bold tracking-widest text-right mt-1 uppercase">تعامل مع <span className="text-primary-500">{review.employeeName}</span></div>
                      </div>
                    </div>
                    <div className="px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-xl text-primary-500 text-lg font-black flex items-center gap-2">
                      {(review.receptionRating + review.behaviorRating) / 2} <span className="text-xs">⭐</span>
                    </div>
                  </div>
                  
                  <div className="space-y-6 pt-2">
                    {review.likedMost && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-success uppercase tracking-widest opacity-60">النقاط الإيجابية</p>
                        <p className="text-white text-lg font-medium leading-relaxed italic">"{review.likedMost}"</p>
                      </div>
                    )}
                    {review.improvement && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-danger uppercase tracking-widest opacity-60">مقترحات التحسين</p>
                        <p className="text-white/80 text-base leading-relaxed">{review.improvement}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="pt-6 flex justify-between items-center text-[10px] text-white/20 font-black border-t border-white/5 flex-row-reverse uppercase tracking-[0.2em]">
                    <div className="flex items-center gap-2">
                       <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse-glow" />
                       <span>{review.carPurchased}</span>
                    </div>
                    <span dir="ltr">{new Date(review.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                </div>
              ))}
              {monthReviews.length === 0 && (
                 <div className="col-span-full text-center py-32 bg-grey-100/30 rounded-[3rem] border border-white/5">
                    <p className="text-white/10 font-black uppercase tracking-[0.2em] text-sm italic">لا توجد تعليقات نصية متاحة في الوقت الحالي</p>
                 </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
