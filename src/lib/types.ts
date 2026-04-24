// ==========================================
// AutoMaster Stars - Type Definitions
// ==========================================

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar?: string;
  joinDate: string;
  isActive: boolean;
}

export interface Review {
  id: string;
  employeeId: string;
  employeeName: string;
  receptionRating: number;
  carExplanation: boolean;
  transparency: boolean;
  serviceSpeed: boolean;
  behaviorRating: number;
  likedMost: string;
  improvement: string;
  firstName: string;
  lastName: string;
  carPurchased: string;
  createdAt: string | any;
}

export interface Service {
  id: string;
  clientId: string;
  employeeId: string;
  description: string;
  date: string;
  isReviewed: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'client' | 'employee' | 'manager';
  avatar?: string;
}

export interface MonthlyStats {
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  month: number;
  year: number;
  averageRating: number;
  totalReviews: number;
  bonusLevel: 'high' | 'medium' | 'low' | 'none';
}

export interface AnnualStats {
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  year: number;
  averageRating: number;
  totalReviews: number;
  monthlyBreakdown: MonthlyStats[];
  bonusLevel: 'high' | 'medium' | 'low' | 'none';
}

export interface EmployeeRanking {
  rank: number;
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  averageRating: number;
  totalReviews: number;
  bonusLevel: 'high' | 'medium' | 'low' | 'none';
  trend: 'up' | 'down' | 'stable';
}

export function getBonusLevel(rating: number): 'high' | 'medium' | 'low' | 'none' {
  if (rating >= 4.5) return 'high';
  if (rating >= 4.0) return 'medium';
  if (rating >= 3.0) return 'low';
  return 'none';
}

export function getBonusLabel(level: 'high' | 'medium' | 'low' | 'none'): string {
  switch (level) {
    case 'high': return 'مكافأة كاملة';
    case 'medium': return 'مكافأة متوسطة';
    case 'low': return 'مكافأة صغرى';
    case 'none': return 'لا توجد مكافأة';
  }
}

export function getBonusColor(level: 'high' | 'medium' | 'low' | 'none'): string {
  switch (level) {
    case 'high': return '#10b981';
    case 'medium': return '#3b82f6';
    case 'low': return '#f59e0b';
    case 'none': return '#ef4444';
  }
}
