import { Review, MonthlyStats, AnnualStats, EmployeeRanking, getBonusLevel, Employee } from './types';

export interface AdvancedStats extends MonthlyStats {
  explanationRate: number;
  transparencyRate: number;
  serviceRate: number;
}

export function calculateMonthlyStats(
  reviews: Review[],
  employee: Employee,
  month: number,
  year: number
): AdvancedStats | null {
  const monthReviews = reviews.filter(r => {
    const d = new Date(r.createdAt);
    return r.employeeName === employee.name && d.getMonth() + 1 === month && d.getFullYear() === year;
  });

  if (monthReviews.length === 0) return null;

  const total = monthReviews.length;
  const avg = monthReviews.reduce((sum, r) => sum + (r.receptionRating + r.behaviorRating) / 2, 0) / total;
  const explanationYes = monthReviews.filter(r => r.carExplanation).length;
  const transparencyYes = monthReviews.filter(r => r.transparency).length;
  const serviceYes = monthReviews.filter(r => r.serviceSpeed).length;

  return {
    employeeId: employee.id,
    employeeName: employee.name,
    employeeRole: employee.role,
    month,
    year,
    averageRating: Math.round(avg * 100) / 100,
    totalReviews: total,
    bonusLevel: getBonusLevel(avg),
    explanationRate: Math.round((explanationYes / total) * 100),
    transparencyRate: Math.round((transparencyYes / total) * 100),
    serviceRate: Math.round((serviceYes / total) * 100),
  };
}

export function calculateAnnualStats(
  reviews: Review[],
  employee: Employee,
  year: number
): AnnualStats | null {
  const yearReviews = reviews.filter(r => {
    const d = new Date(r.createdAt);
    return r.employeeName === employee.name && d.getFullYear() === year;
  });

  if (yearReviews.length === 0) return null;

  const avg = yearReviews.reduce((sum, r) => sum + (r.receptionRating + r.behaviorRating) / 2, 0) / yearReviews.length;

  const monthlyBreakdown: MonthlyStats[] = [];
  for (let m = 1; m <= 12; m++) {
    const stats = calculateMonthlyStats(reviews, employee, m, year);
    if (stats) monthlyBreakdown.push(stats);
  }

  return {
    employeeId: employee.id,
    employeeName: employee.name,
    employeeRole: employee.role,
    year,
    averageRating: Math.round(avg * 100) / 100,
    totalReviews: yearReviews.length,
    monthlyBreakdown,
    bonusLevel: getBonusLevel(avg),
  };
}

export function calculateRankings(
  reviews: Review[],
  employees: Employee[],
  year: number,
  month?: number
): EmployeeRanking[] {
  const rankings: EmployeeRanking[] = [];

  for (const emp of employees) {
    let filteredReviews: Review[];

    if (month) {
      filteredReviews = reviews.filter(r => {
        const d = new Date(r.createdAt);
        return r.employeeName === emp.name && d.getFullYear() === year && d.getMonth() + 1 === month;
      });
    } else {
      filteredReviews = reviews.filter(r => {
        const d = new Date(r.createdAt);
        return r.employeeName === emp.name && d.getFullYear() === year;
      });
    }

    if (filteredReviews.length === 0) continue;

    const avg = filteredReviews.reduce((sum, r) => sum + (r.receptionRating + r.behaviorRating) / 2, 0) / filteredReviews.length;

    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (month && month > 1) {
      const prevMonthReviews = reviews.filter(r => {
        const d = new Date(r.createdAt);
        return r.employeeName === emp.name && d.getFullYear() === year && d.getMonth() + 1 === month - 1;
      });
      if (prevMonthReviews.length > 0) {
        const prevAvg = prevMonthReviews.reduce((sum, r) => sum + (r.receptionRating + r.behaviorRating) / 2, 0) / prevMonthReviews.length;
        if (avg > prevAvg + 0.1) trend = 'up';
        else if (avg < prevAvg - 0.1) trend = 'down';
      }
    }

    rankings.push({
      rank: 0,
      employeeId: emp.id,
      employeeName: emp.name,
      employeeRole: emp.role,
      averageRating: Math.round(avg * 100) / 100,
      totalReviews: filteredReviews.length,
      bonusLevel: getBonusLevel(avg),
      trend,
    });
  }

  rankings.sort((a, b) => b.averageRating - a.averageRating);
  rankings.forEach((r, i) => r.rank = i + 1);

  return rankings;
}

export function getOverallStats(reviews: Review[], year: number, totalEmployees: number) {
  const yearReviews = reviews.filter(r => new Date(r.createdAt).getFullYear() === year);
  const totalReviews = yearReviews.length;
  const avgRating = totalReviews > 0
    ? Math.round((yearReviews.reduce((s, r) => s + (r.receptionRating + r.behaviorRating) / 2, 0) / totalReviews) * 100) / 100
    : 0;
  const activeEmployees = new Set(yearReviews.map(r => r.employeeName)).size;

  return {
    totalReviews,
    avgRating,
    activeEmployees,
    totalEmployees,
  };
}
