export default function Footer() {
  return (
    <footer className="py-20 border-t border-glass-border bg-grey-50/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-12">

          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-500 flex items-center justify-center font-black text-black rounded shadow-gold">AM</div>
              <span className="font-black text-xl tracking-tighter text-white">
                <span className="text-primary-500">AUTO</span>MASTER
              </span>
            </div>
            <p className="text-grey-500 text-sm max-w-xs text-center md:text-right">
              رأيك يهمنا لتحسين خدماتنا. شكراً على ثقتك بنا.
            </p>
          </div>

          <div className="flex gap-8 items-center text-sm font-bold text-grey-500">
            <a href="https://www.automasterdz.com" target="_blank" className="hover:text-primary-500 transition-colors">موقعنا</a>
            <a href="/employees" className="hover:text-primary-500 transition-colors">الفريق</a>
            <a href="/dashboard" className="hover:text-primary-500 transition-colors">الإدارة</a>
          </div>

          <div className="text-xs font-medium text-grey-600 flex flex-col items-center md:items-end gap-1">
            <div>&copy; {new Date().getFullYear()} AUTOMASTER ALGERIA. جميع الحقوق محفوظة.</div>
            <div className="flex gap-3">
              <span>🚗</span>
              <span>🇩🇿</span>
              <span>📍 حي الموز، الجزائر العاصمة</span>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}
