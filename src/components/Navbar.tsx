'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  return (
    <nav className="h-20 bg-black/50 backdrop-opacity-50 backdrop-blur-[30px] border-b border-white/5 relative z-50">
      <div className="max-w-[14500px] mx-auto h-full px-8 md:px-16 flex items-center justify-center relative">

        {/* Navigation Links - Dead Center */}
        <div className="flex items-center gap-10 lg:gap-25 text-1xl md:text-1xl font-black uppercase tracking-[0.1em]">
          <Link
            href="/"
            className={`${isActive('/') ? 'text-[#68c94f]' : 'text-white'} hover:text-[#86d773] transition-colors`}
          >
            الرئيسية
          </Link>
          <a
            href="https://automasterdz.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-[#86d773] transition-colors"
          >
            المعرض
          </a>
          <Link
            href="/admin"
            className={`${(isActive('/admin') || isActive('/dashboard')) ? 'text-[#68c94f]' : 'text-white'} hover:text-[#86d773] transition-colors`}
          >
            الإدارة
          </Link>
        </div>

        {/* Logo Section - Fixed at the left side (RTL context) */}
        <div className="absolute left-10 md:left-32 invisible md:visible">
          <Link href="/" className="flex items-center gap-4 group transition-all shrink-0">
            <img
              src="/logo.png"
              alt="AutoMaster Logo"
              className="h-10 md:h-12 w-auto object-contain animate-fadeIn"
            />
          </Link>
        </div>
      </div>
    </nav>
  );
}
