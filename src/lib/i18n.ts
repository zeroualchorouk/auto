export const translations = {
  ar: {
    // Navbar
    home: "الرئيسية",
    employees: "الموظفون",
    login: "تسجيل الدخول",
    manager_space: "فضاء المسير",
    logout: "تسجيل الخروج",
    dashboard: "لوحة التحكم",

    // Hero
    hero_badge: "منصة تقييم أوتو ماستر",
    hero_title: "قيم بكل",
    hero_highlight: "ثقة",
    hero_subtitle: "جودة الخدمة والأداء",
    hero_desc: "ساعدنا في مكافأة التميز من أجل رضاكم التام. كل تقييم مهم لتحسين جودة خدماتنا.",
    btn_rate: "⭐ قيم موظف",
    btn_manager: "🔐 فضاء المسير",

    // Common
    loading: "جاري التحميل...",
    error: "خطأ",
    success: "تم بنجاح",
    back: "رجوع",
    save: "حفظ",
    cancel: "إلغاء",

    // Home Page
    top_performers_label: "أداء استثنائي",
    top_performers_title: "أفضل موظفينا",
    top_performers_desc: "اكتشف أعضاء فريقنا الذين يتميزون بالتميز في خدمة العملاء.",
    view_all_team: "عرض الفريق بأكمله",
    how_it_works_label: "كيف يعمل؟",
    how_it_works_title: "تقييم الخدمة في 3 خطوات",
    step1_title: "اختر",
    step1_desc: "حدد الموظف الذي اعتنى بسيارتك.",
    step2_title: "قيم",
    step2_desc: "امنح درجة من 1 إلى 5 نجوم وأضف تعليقاً.",
    step3_title: "حسن",
    step3_desc: "تعليقاتكم تساعدنا على تحسين خدماتنا باستمرار.",

    // Employee Profiles
    choose_employee: "اختر موظفاً",
    search_placeholder: "ابحث بالاسم أو الدور...",
    dept_all: "الكل",
    dept_mechanical: "ميكانيك",
    dept_electric: "كهرباء",
    dept_bodywork: "هيكل",
    dept_diag: "تشخيص",
    dept_sales: "مبيعات",
    no_employee_found: "لم يتم العثور على موظف يطابق بحثك.",
    reset_filters: "إعادة ضبط الفلاتر",
    
    // Employee Detail
    avg_rating: "متوسط التقييم",
    rating: "التقييم",
    reviews_count: "التقييمات",
    leave_review: "⭐ اترك تقييماً",
    employee_details: "تفاصيل الموظف",
    department: "القسم",
    status: "الحالة",
    active: "نشط",
    last_reviews: "آخر التقييمات",
    no_reviews_yet: "لا توجد تقييمات بعد. كن أول من يقيم!",

    // Review Form
    review_title: "تقييم الموظف",
    review_subtitle: "رأيك يهمنا لتحسين جودتنا.",
    rating_label: "التقييم العام",
    comment_label: "تعليقك (اختياري)",
    comment_placeholder: "أخبرنا كيف كانت تجربتك مع هذا الموظف...",
    submit_review: "إرسال التقييم",
    review_success: "شكراً لتقييمك! تم إرساله بنجاح.",

    // Dashboard
    manager_dashboard: "لوحة تحكم المسير",
    performance_tracking: "تتبع الأداء والمكافآت",
    stats_overview: "نظرة عامة",
    total_reviews: "إجمالي التقييمات",
    active_staff: "الموظفون النشطون",
    monthly_rankings: "ترتيب الموظفين",
    rank: "الترتيب",
    employee: "الموظف",
    bonus: "المكافأة",
    trend: "التوجه",
    bonus_high: "مكافأة كاملة",
    bonus_medium: "مكافأة متوسطة",
    bonus_low: "مكافأة صغرى",
    no_bonus: "لا توجد مكافأة",

    // Login
    login_title: "دخول المسير",
    login_desc: "أدخل بياناتك للوصول إلى لوحة التحكم.",
    email_label: "البريد الإلكتروني",
    password_label: "كلمة المرور",
    signin_btn: "تسجيل الدخول",
    demo_credentials: "بيانات ديمو للمسير:",
  }
};

export type Language = keyof typeof translations;
export const defaultLang: Language = 'ar';
