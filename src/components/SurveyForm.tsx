'use client';

import React, { useState, useEffect } from 'react';
import { createFirestoreReview, getFirestoreEmployees } from '@/lib/firestore';
import { Review, Employee } from '@/lib/types';

export default function SurveyForm() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    employeeName: '',
    receptionRating: 0,
    carExplanation: null as boolean | null,
    transparency: null as boolean | null,
    serviceSpeed: null as boolean | null,
    behaviorRating: 0,
    likedMost: '',
    improvement: '',
    firstName: '',
    lastName: '',
    carPurchased: '',
  });

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 5) {
      nextStep();
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await createFirestoreReview({
        ...formData,
        carExplanation: formData.carExplanation || false,
        transparency: formData.transparency || false,
        serviceSpeed: formData.serviceSpeed || false,
        employeeName: formData.employeeName || 'غير محدد'
      } as Omit<Review, 'id' | 'createdAt'>);
      setStep(6);
    } catch (error) {
      console.error('Error submitting review:', error);
      setError('عذراً، حدث خطأ أثناء إرسال تقييمكم. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setHasMounted(true);
    const fetchEmployees = async () => {
      const emps = await getFirestoreEmployees();
      // Custom sort to ensure desired order: Mahdi, Moumen, Sid Ahmed, then Other
      const order = ['mahdi', 'moumen', 'sid_ahmed', 'other'];
      const sortedEmps = [...emps].sort((a, b) => {
        const indexA = order.indexOf(a.id);
        const indexB = order.indexOf(b.id);
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        return a.name.localeCompare(b.name);
      });
      setEmployees(sortedEmps);
    };
    fetchEmployees();
  }, []);

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (step) {
      case 1: // Welcome Screen
        return (
          <div className="text-center space-y-8 animate-fadeIn py-12 flex flex-col items-center">
            <div className="space-y-6">
              <h1 className="text-[60px] md:text-[110px] font-black text-[#68c94f] leading-[1.2] tracking-tight italic" style={{ fontFamily: "'Outfit', sans-serif", textShadow: '1px 2px 15px #68c94f71' }}>
                AUTOMASTER
              </h1>
              <p className="text-white text-4xl font-black tracking-tight">نشكركم على ثقتكم الكريمة</p>
            </div>

            <p className="text-xl md:text-2xl text-[#FFFFFF] font-medium max-w-4xl mx-auto leading-relaxed opacity-100 pt-4">
              رأيكم يساعدنا على تحسين جودة خدماتنا باستمرار. <br className="hidden md:block" />
              لن يستغرق الاستبيان أكثر من دقيقة واحدة.
            </p>

            <div className="pt-8 flex justify-center w-full">
              <button
                onClick={nextStep}
                className="btn-primary-neon px-12 py-5 text-xl"
              >
                بدء التقييم
              </button>
            </div>
          </div>
        );

      case 2: // Employee Selection
        return (
          <div className="animate-fadeIn w-full flex flex-col items-center">
            {/* Increased spacing between titles for better visual separation */}
            <div className="text-center space-y-10 mb-16 w-full">
              <h2 className="text-2xl font-black text-[#68c94f] uppercase tracking-[0.35em]" style={{ letterSpacing: '0.6em' }}>اختيار الموظف</h2>
              <h3 className="text-5xl md:text-6xl font-black text-white leading-tight">
                 مع من تعاملتم اليوم؟
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-6xl mx-auto mb-16">
              {employees.length > 0 ? employees.map((emp, index) => {
                const isSelected = formData.employeeName === emp.name;
                return (
                  <button
                    key={emp.id}
                    onClick={() => {
                      updateField('employeeId', emp.id);
                      updateField('employeeName', emp.name);
                      nextStep();
                    }}
                    className="group relative flex flex-col items-center text-center transition-all duration-300 ease-out outline-none h-full"
                    style={{
                      animationDelay: `${index * 50}ms`,
                      animationFillMode: 'both',
                    }}
                  >
                    <div
                      className="relative w-full rounded-[2.5rem] transition-all duration-300 flex flex-col items-center justify-center space-y-6 h-full"
                      style={{
                        background: '#1E1E1E',
                        border: isSelected
                          ? '2px solid rgba(104, 201, 79, 0.6)'
                          : '1px solid rgba(255,255,255,0.1)',
                        boxShadow: isSelected
                          ? '0 12px 40px rgba(104, 201, 79, 0.1)'
                          : 'none',
                        padding: '24px 16px',
                      }}
                    >
                      <div className="absolute inset-0 rounded-[2.5rem] group-hover:scale-[1.03] group-hover:bg-[#68c94f]/5 transition-all duration-300 pointer-events-none" />

                      <div
                        className="relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 mb-2"
                        style={{
                          background: isSelected
                            ? 'rgba(104, 201, 79, 0.2)'
                            : 'rgba(255,255,255,0.05)',
                          border: isSelected
                            ? '2px solid rgba(104, 201, 79, 0.5)'
                            : '1px solid rgba(255,255,255,0.1)',
                        }}
                      >
                        <span
                          className="font-black text-sm"
                          style={{ color: isSelected ? '#68c94f' : 'rgba(255,255,255,0.2)' }}
                        >
                          {emp.name.slice(0, 2)}
                        </span>

                        {isSelected && (
                          <div
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full"
                            style={{
                              background: '#68c94f',
                              boxShadow: '0 4px 12px rgba(104, 201, 79, 0.4)',
                            }}
                          />
                        )}
                      </div>

                      <div className="space-y-2">
                        <h4
                          className="font-black text-2xl transition-all duration-500 tracking-tight leading-tight"
                          style={{
                            color: isSelected ? '#68c94f' : '#FFFFFF',
                            textShadow: isSelected ? '0 4px 16px rgba(104, 201, 79, 0.15)' : 'none',
                          }}
                        >
                          {emp.name}
                        </h4>
                        <p className="text-white/40 text-xs font-black uppercase tracking-[0.2em]">مستشار المبيعات</p>
                      </div>
                    </div>
                  </button>
                );
              }) : (
                <div className="col-span-full py-20 text-center flex flex-col items-center">
                  <div className="w-8 h-8 border-2 border-[#68c94f] border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-white/40">جاري تحميل قائمة الموظفين...</p>
                </div>
              )}
            </div>

            <div className="flex justify-center w-full">
              <button onClick={prevStep} className="btn-secondary-neon">الرجوع</button>
            </div>
          </div>
        );

      case 3: // Rating & Binary Options
        return (
          <div className="animate-fadeIn w-full space-y-8 pb-2">
            <div className="text-center space-y-2 mb-4">
              <h2 className="text-2xl mt-[-50px] font-black text-[#68c94f] uppercase tracking-[0.35em]" style={{ letterSpacing: '0.6em' }}>رأيكم يهمنا</h2>
              <h3 className="text-4xl font-black text-white leading-tight">
                رأيكم في الخدمة
              </h3>
            </div>

            <div className="w-full grid grid-cols-1 gap-4 max-w-3xl mx-auto">
              <div
                className="group relative rounded-[2rem] p-2 md:p-3 transition-all duration-500 flex flex-col items-center text-center space-y-1"
                style={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <div className="absolute inset-0 rounded-[2rem] group-hover:bg-[#68c94f]/5 transition-all duration-500 pointer-events-none" />
                <label className="block text-white text-lg font-black tracking-tight relative">كيف كان الاستقبال؟</label>
                <div className="flex justify-center gap-3 relative w-full" style={{ direction: 'rtl' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => updateField('receptionRating', star)}
                      className={`text-4xl md:text-5xl transition-all duration-300 drop-shadow-2xl ${formData.receptionRating >= star
                        ? 'text-[#68c94f] scale-110 drop-shadow-[0_4px_16px_rgba(104,_201,_79,_0.6)]'
                        : 'text-white/5 hover:text-white/20 hover:scale-110'
                        }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="group relative rounded-[2rem] p-2 md:p-3 transition-all duration-500 flex flex-col items-center text-center space-y-2"
                style={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <div className="absolute inset-0 rounded-[2rem] group-hover:bg-[#68c94f]/5 transition-all duration-500 pointer-events-none" />
                <label className="block text-white text-lg font-black tracking-tight relative">كيف تقيمون سلوك الموظف ومظهره؟</label>
                <div className="flex justify-center gap-3 relative w-full" style={{ direction: 'rtl' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => updateField('behaviorRating', star)}
                      className={`text-4xl md:text-5xl transition-all duration-300 drop-shadow-2xl ${formData.behaviorRating >= star
                        ? 'text-[#68c94f] scale-110 drop-shadow-[0_4px_16px_rgba(104,_201,_79,_0.6)]'
                        : 'text-white/5 hover:text-white/20 hover:scale-110'
                        }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mt-0">
                {[
                  { id: 'carExplanation', label: 'هل كان شرح السيارة واضحاً؟' },
                  { id: 'transparency', label: 'هل كانت الأسعار واضحة وشفافة؟' },
                  { id: 'serviceSpeed', label: 'هل كانت الخدمة سريعة؟' },
                ].map(item => (
                  <div
                    key={item.id}
                    className="group relative rounded-[2rem] p-3 transition-all duration-500 space-y-3 flex flex-col items-center justify-between"
                    style={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    <label className="block text-white/100 text-sm font-bold tracking-tight text-center">{item.label}</label>
                    <div className="flex gap-2 w-full">
                      <button
                        type="button"
                        onClick={() => updateField(item.id, true)}
                        className={`flex-1 py-1.5 rounded-lg font-black transition-all border-2 text-sm ${(formData as any)[item.id] === true
                          ? 'bg-[#68c94f] text-black border-[#68c94f] shadow-[0_4px_12px_rgba(104,_201,_79,_0.3)]'
                          : 'bg-white/5 text-white/40 border-transparent hover:bg-white/10'
                          }`}
                      >
                        نعم
                      </button>
                      <button
                        type="button"
                        onClick={() => updateField(item.id, false)}
                        className={`flex-1 py-1.5 rounded-lg font-black transition-all border-2 text-sm ${(formData as any)[item.id] === false
                          ? 'bg-white/90 text-black border-white shadow-[0_0_12px_rgba(255,255,255,0.2)]'
                          : 'bg-white/5 text-white/40 border-transparent hover:bg-white/10'
                          }`}
                      >
                        لا
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center flex-row-reverse mt-[-40px] gap-4 pt-8 w-full max-w-3xl mx-auto">
              <button type="button" onClick={nextStep} className="btn-primary-neon px-12">التالي</button>
              <button type="button" onClick={prevStep} className="btn-secondary-neon px-12">رجوع</button>
            </div>
          </div>
        );

      case 4: // Comments
        return (
          <div className="animate-fadeIn w-full space-y-6">
            <div className="text-center space-y-2 mb-4">
              <h2 className="text-sm font-black text-[#68c94f] uppercase tracking-[0.35em]" style={{ letterSpacing: '0.35em' }}>الملاحظات</h2>
              <h3 className="text-4xl font-black text-white leading-tight">
                هل لديكم ملاحظات إضافية؟
              </h3>
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
               {[
                { id: 'likedMost', label: 'ما الذي أعجبكم أكثر؟', color: '#68c94f' },
                { id: 'improvement', label: 'ما الذي تودّون تحسينه؟', color: '#FFFFFF' }
              ].map(item => (
                <div
                  key={item.id}
                  className="group relative w-full rounded-[2rem] p-4 md:p-6 transition-all duration-500 space-y-4 bg-[#1E1E1E] border border-white/10 flex flex-col items-center"
                >
                  <label className="block text-white text-xl font-black tracking-tight text-center">{item.label}</label>
                  <textarea
                    value={(formData as any)[item.id]}
                    onChange={(e) => updateField(item.id, e.target.value)}
                    placeholder="..."
                    className="w-full p-4 bg-white/[0.03] border border-white/10 rounded-[1.5rem] text-white min-h-[100px] focus:border-[#68c94f] outline-none transition-all placeholder:text-white/10 text-center text-base font-medium resize-none shadow-inner"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-center flex-row-reverse gap-4 pt-4 w-full max-w-5xl mx-auto">
              <button type="button" onClick={nextStep} className="btn-primary-neon px-12">التالي</button>
              <button type="button" onClick={prevStep} className="btn-secondary-neon px-12">رجوع</button>
            </div>
          </div>
        );

      case 5: // Client Info
        return (
          <form onSubmit={handleSubmit} className="animate-fadeIn w-full space-y-8 flex flex-col items-center">
            {/* Added more generous padding for a luxurious feel */}
            <div className="text-center space-y-6 w-full max-w-5xl mx-auto">
              <h2 className="text-4xl font-black text-white tracking-tighter">الخطوة الأخيرة</h2>
              <p className="text-[#68c94f] font-black text-3xl drop-shadow-[0_4px_12px_rgba(104,_201,_79,_0.4)]">🎁 راك داخل في السحب على هدية من AUTOMASTER 🎁</p>
              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-bold inline-block mx-auto">
                  {error}
                </div>
              )}
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mt-2">
              {[
                { id: 'firstName', label: 'الاسم الأول' },
                { id: 'lastName', label: 'اللقب' },
                { id: 'carPurchased', label: 'السيارة المشتراة' },
              ].map(item => (
                <div key={item.id} className="group relative w-full rounded-[2rem] p-6 md:p-8 transition-all duration-500 bg-[#1E1E1E] border border-white/10 text-center space-y-4 flex flex-col items-center px-4">
                  <label className="block text-white/40 text-xs font-black uppercase tracking-[0.2em]">{item.label}</label>
                  <input
                    type="text"
                    required
                    value={(formData as any)[item.id]}
                    onChange={(e) => updateField(item.id, e.target.value)}
                    className="w-full p-2 bg-transparent border-b-2 border-white/10 text-white focus:border-[#68c94f] outline-none text-center font-black text-2xl transition-all"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-4 pt-10 w-full max-w-6xl mx-auto">
              <button type="button" onClick={prevStep} className="btn-secondary-neon">رجوع</button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary-neon px-12"
              >
                {loading ? 'جارٍ الإرسال...' : 'إرسال التقييم'}
              </button>
            </div>
          </form>
        );

      case 6: // Success Screen
        return (
          <div className="flex flex-col items-center justify-center w-full">
            <div className="flex flex-col items-center text-center space-y-16 animate-fadeIn p-12 md:p-20 w-full max-w-4xl mx-auto bg-gradient-to-b from-white/5 to-transparent rounded-[3rem] border border-white/5">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-[#68c94f]/10 flex items-center justify-center animate-pulse">
                  <svg className="w-16 h-16 text-[#68c94f]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                </div>
                <div className="absolute inset-0 rounded-full border-2 border-[#68c94f]/20 animate-ping" />
              </div>
              <div className="space-y-2">
                <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter">شكراً <span className="text-[#68c94f]">لكم</span></h1>
                <p className="text-[#BFBFBF] text-2xl font-bold leading-relaxed opacity-80">رأيكم يساعدنا على أن نكون دائماً في المستوى المطلوب</p>
                <div className="p-4 bg-[#68c94f]/5 rounded-2xl border border-[#68c94f]/10 inline-block">
                  <p className="text-[#68c94f] font-black text-4xl">حظاً موفقاً في السحب!</p>
                </div>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="btn-primary-neon px-12 py-5 mt-8"
              >
                تقديم تقييم آخر
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!hasMounted) return (
    <div className="min-h-[600px] flex items-center justify-center w-full">
      <div className="w-12 h-12 border-4 border-[#68c94f] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    // Lifted the form significantly upward using -mt-32 md:-mt-48 as requested
    <div className={`w-full mx-auto relative z-10 transition-all duration-700 ease-in-out flex flex-col items-center justify-center -mt-32 md:-mt-48 ${step >= 2 && step <= 5 ? 'max-w-7xl' : 'max-w-5xl'}`}>

      {/* Progress bar */}
      {step < 6 && (
        <div className="mb-24 flex items-center justify-center gap-4 w-full px-4 max-w-4xl mx-auto">
          {[1, 2, 3, 4, 5].map(s => (
            <div key={s} className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/5">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: step >= s ? '100%' : '0%',
                  background: '#68c94f',
                  boxShadow: step >= s ? '0 2px 8px rgba(104, 201, 79, 0.4)' : 'none',
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Removed fixed min-height so it floats perfectly in the center based on its content */}
      <div className="relative w-full flex flex-col items-center justify-center px-4">
        {renderStep()}
      </div>
    </div>
  );
};