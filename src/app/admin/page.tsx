"use client";

import React, { useState, useEffect, useMemo } from "react";
import { subscribeToReviews, getFirestoreEmployees } from "@/lib/firestore";
import { Review, Employee } from "@/lib/types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Activity,
  CheckCircle,
  HelpCircle,
  Clock,
  LayoutGrid,
  TrendingUp,
  ChevronDown,
  User,
  Users
} from "lucide-react";
import EmployeeManagement from "@/components/EmployeeManagement";

export default function AdminDashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter
  const [activeTab, setActiveTab] = useState<"analytics" | "management">("analytics");
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    let unsubscribe: () => void;

    const initData = async () => {
      setLoading(true);
      try {
        const emps = await getFirestoreEmployees();
        setEmployees(emps);

        // Map real-time updates
        unsubscribe = subscribeToReviews((revs) => {
          setReviews(revs);
          setLoading(false);
        });
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    initData();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const employeeAnalytics = useMemo(() => {
    return employees.map((emp) => {
      const empReviews = reviews.filter(r => r.employeeName === emp.name && new Date(r.createdAt).getFullYear() === selectedYear);
      const totalReviews = empReviews.length;
      
      const averageRating = totalReviews > 0 ? empReviews.reduce((sum, r) => sum + (r.receptionRating + r.behaviorRating) / 2, 0) / totalReviews : 0;
      
      const explanationRate = totalReviews > 0 ? (empReviews.filter(r => r.carExplanation).length / totalReviews) * 100 : 0;
      const transparencyRate = totalReviews > 0 ? (empReviews.filter(r => r.transparency).length / totalReviews) * 100 : 0;
      const serviceRate = totalReviews > 0 ? (empReviews.filter(r => r.serviceSpeed).length / totalReviews) * 100 : 0;

      let status: "Excellent" | "Good" | "Needs Improvement" = "Needs Improvement";
      if (averageRating >= 4.5) status = "Excellent";
      else if (averageRating >= 3.5) status = "Good";

      const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
      const monthlyData = months.map((monthName, index) => {
        const monthNum = index + 1;
        const revs = empReviews.filter((r) => new Date(r.createdAt).getMonth() + 1 === monthNum);
        const avg = revs.length > 0 ? revs.reduce((sum, r) => sum + (r.receptionRating + r.behaviorRating) / 2, 0) / revs.length : 0;
        return {
          name: monthName,
          rating: parseFloat(avg.toFixed(1)),
        };
      });

      return {
        employee: emp,
        averageRating,
        totalReviews,
        explanationRate,
        transparencyRate,
        serviceRate,
        status,
        monthlyData
      };
    }).sort((a, b) => b.averageRating - a.averageRating);
  }, [employees, reviews, selectedYear]);

  // Filter the sections to show
  const visibleEmployees = useMemo(() => {
    if (selectedEmployee === "all") return employeeAnalytics;
    return employeeAnalytics.filter(e => e.employee.id === selectedEmployee);
  }, [employeeAnalytics, selectedEmployee]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#121212]">
        <div className="w-8 h-8 border-2 border-[#68c94f] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white py-12 md:py-20 px-6 md:px-12 font-sans" dir="rtl">
      <div className="max-w-[1600px] mx-auto w-full">
      
      {/* Header & Main Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-[#1A1A1A] pb-6">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-white flex items-center gap-3">
             <Activity className="w-6 h-6 text-[#68c94f]" /> تقييم أداء الموظفين
          </h1>
          <p className="text-[#BFBFBF] text-sm mt-3 font-light">مراقبة وتقييم تفصيلي مخصص لكل موظف على حدة</p>
        </div>

        <div className="flex items-center gap-3 justify-start">
           <div className="relative">
             <select 
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="appearance-none bg-[#1A1A1A] text-white text-sm border border-[#222] rounded-md px-4 py-2.5 pr-10 focus:outline-none focus:border-[#68c94f] transition-colors cursor-pointer min-w-[200px]"
                disabled={activeTab !== "analytics"}
             >
                <option value="all">عرض مقارنة جميع الموظفين</option>
                {employees.map(e => (
                   <option key={e.id} value={e.id}>{e.name}</option>
                ))}
             </select>
             <ChevronDown className="w-4 h-4 text-[#BFBFBF] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
           </div>

           <div className="relative hidden md:block">
             <select 
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="appearance-none bg-[#1A1A1A] text-white text-sm border border-[#222] rounded-md px-4 py-2.5 pr-10 focus:outline-none focus:border-[#68c94f] transition-colors cursor-pointer"
                disabled={activeTab !== "analytics"}
             >
                {[2024, 2025, 2026].map(year => (
                   <option key={year} value={year}>{year}</option>
                ))}
             </select>
             <ChevronDown className="w-4 h-4 text-[#BFBFBF] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
           </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setActiveTab("analytics")}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${
            activeTab === "analytics"
              ? "bg-[#68c94f]/10 text-[#68c94f] border border-[#68c94f]/20"
              : "bg-[#1A1A1A] text-[#BFBFBF] border border-[#222] hover:bg-[#252525]"
          }`}
        >
          <Activity className="w-5 h-5" /> الإحصائيات
        </button>
        <button
          onClick={() => setActiveTab("management")}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${
            activeTab === "management"
              ? "bg-[#68c94f]/10 text-[#68c94f] border border-[#68c94f]/20"
              : "bg-[#1A1A1A] text-[#BFBFBF] border border-[#222] hover:bg-[#252525]"
          }`}
        >
          <Users className="w-5 h-5" /> إدارة الموظفين
        </button>
      </div>

      {activeTab === "management" ? (
        <EmployeeManagement />
      ) : (
        <div className={`grid gap-8 ${visibleEmployees.length > 1 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'}`}>
          {/* Grid for Employee Sections (Enables Side-by-Side Comparison) */}
        
        {visibleEmployees.map((data, idx) => {
          const isExcellent = data.status === "Excellent";
          
          return (
            <div key={data.employee.id} className="bg-[#202020] p-6 lg:p-8 rounded-lg border border-[#2a2a2a] flex flex-col h-full shadow-lg">
              
              {/* Employee Header */}
              <div className="flex justify-between items-center mb-8 border-b border-[#222] pb-4">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-[#121212] border border-[#333] flex items-center justify-center">
                     <User className={`w-5 h-5 ${isExcellent ? 'text-[#68c94f]' : 'text-[#BFBFBF]'}`} />
                   </div>
                   <div className="flex flex-col">
                      <h2 className="text-2xl font-black text-white tracking-tight" style={{ textShadow: '0 2px 10px rgba(0,0,0,1)' }}>{data.employee.name}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-1.5 h-1.5 bg-[#68c94f] rounded-full shadow-[0_0_5px_#68c94f]"></div>
                        <p className="text-[10px] text-[#888] font-black uppercase tracking-widest">Employee Profile Active</p>
                      </div>
                   </div>
                </div>
                <span className={`px-4 py-1.5 text-xs font-normal rounded-full border ${
                  data.status === 'Excellent' ? 'bg-[#68c94f]/5 text-[#68c94f] border-[#68c94f]/20' : 
                  data.status === 'Good' ? 'bg-[#BFBFBF]/5 text-[#BFBFBF] border-[#BFBFBF]/20' : 
                  'bg-[#333]/30 text-[#777] border-[#333]'
                }`}>
                   {data.status === 'Excellent' ? 'تقييم ممتاز' : data.status === 'Good' ? 'أداء مستقر' : 'تراجع في الأداء'}
                </span>
              </div>
              
              {/* Employee Details Setup */}
              <div className="flex flex-col lg:flex-row gap-8 flex-1">
                 
                  {/* Left Column: Fast Stats */}
                  <div className="flex flex-col gap-3 lg:w-1/3">
                    <div className="bg-[#121212] p-4 rounded-xl border border-[#2a2a2a] border-r-2 border-r-[#68c94f] flex-1 flex flex-col justify-center">
                       <div className="text-[#BFBFBF] text-[10px] uppercase tracking-wider font-bold mb-1 flex items-center gap-2">
                          <TrendingUp className="w-3 h-3 text-[#68c94f]" /> متوسط التقييم
                       </div>
                       <div className="flex items-baseline gap-1">
                         <div className="text-3xl font-black text-white">{data.averageRating.toFixed(1)}</div>
                         <div className="text-[10px] text-[#555]">/ 5.0</div>
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-[#121212] p-3 rounded-xl border border-[#2a2a2a] flex flex-col items-center justify-center text-center">
                        <HelpCircle className="w-3 h-3 text-[#BFBFBF] mb-1" />
                        <div className="text-[10px] text-[#555] font-bold">الشرح</div>
                        <div className="text-xs font-black text-white">{Math.round(data.explanationRate)}%</div>
                      </div>
                      <div className="bg-[#121212] p-3 rounded-xl border border-[#2a2a2a] flex flex-col items-center justify-center text-center">
                        <CheckCircle className="w-3 h-3 text-[#BFBFBF] mb-1" />
                        <div className="text-[10px] text-[#555] font-bold">الشفافية</div>
                        <div className="text-xs font-black text-white">{Math.round(data.transparencyRate)}%</div>
                      </div>
                      <div className="bg-[#121212] p-3 rounded-xl border border-[#2a2a2a] flex flex-col items-center justify-center text-center">
                        <Clock className="w-3 h-3 text-[#BFBFBF] mb-1" />
                        <div className="text-[10px] text-[#555] font-bold">السرعة</div>
                        <div className="text-xs font-black text-white">{Math.round(data.serviceRate)}%</div>
                      </div>
                    </div>

                    <div className="bg-[#121212] p-3 rounded-xl border border-[#2a2a2a] flex items-center justify-between px-4">
                       <div className="text-[#BFBFBF] text-[10px] font-bold flex items-center gap-2">
                          <LayoutGrid className="w-3 h-3" /> إجمالي التقييمات
                       </div>
                       <div className="text-sm font-black text-white">{data.totalReviews}</div>
                    </div>
                  </div>
                 
                  {/* Right Column: Chart representation representing ONLY this specific employee */}
                  <div className="lg:w-2/3 flex flex-col h-[240px]">
                    <div className="text-xs text-[#BFBFBF] font-light mb-4">التسلسل الزمني لتقييم الموظف خلال {selectedYear}</div>
                    <div className="flex-1 w-full relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data.monthlyData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                          <XAxis 
                            dataKey="name" 
                            stroke="#555" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false} 
                            dy={10}
                          />
                          <YAxis 
                            stroke="#555" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false} 
                            domain={[0, 5]} 
                            dx={-10}
                          />
                          <Tooltip 
                            cursor={{ stroke: '#222', strokeWidth: 1 }}
                            contentStyle={{ backgroundColor: '#121212', border: '1px solid #2a2a2a', borderRadius: '4px', padding: '10px' }}
                            itemStyle={{ color: '#68c94f', fontWeight: '400', fontSize: '13px' }}
                            labelStyle={{ color: '#BFBFBF', marginBottom: '4px', fontSize: '11px' }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="rating" 
                            name="التقييم"
                            stroke={isExcellent ? "#68c94f" : "#BFBFBF"} 
                            strokeWidth={2} 
                            dot={false}
                            activeDot={{ r: 4, fill: '#121212', stroke: isExcellent ? '#68c94f' : '#BFBFBF', strokeWidth: 2 }} 
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
              </div>

            </div>
          );
        })}

        {visibleEmployees.length === 0 && (
           <div className="col-span-full py-20 text-center border border-[#222] rounded-lg bg-[#1A1A1A]">
             <div className="text-[#555] text-sm font-light">لا توجد بيانات متاحة لهذا العام.</div>
           </div>
        )}
      </div>
      )}
      </div>
    </div>
  );
}
