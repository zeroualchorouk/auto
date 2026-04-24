// ==========================================
// AutoMaster Stars - Mock Data
// ==========================================
import { Employee, Review, Service, User } from './types';

export const mockEmployees: Employee[] = [
  {
    id: 'emp-001',
    name: 'Karim Benali',
    role: 'Mécanicien Senior',
    department: 'Mécanique',
    avatar: '',
    joinDate: '2022-03-15',
    isActive: true,
  },
  {
    id: 'emp-002',
    name: 'Youcef Hadj',
    role: 'Électricien Auto',
    department: 'Électricité',
    avatar: '',
    joinDate: '2021-07-20',
    isActive: true,
  },
  {
    id: 'emp-003',
    name: 'Amine Meziane',
    role: 'Carrossier',
    department: 'Carrosserie',
    avatar: '',
    joinDate: '2023-01-10',
    isActive: true,
  },
  {
    id: 'emp-004',
    name: 'Mohamed Saidi',
    role: 'Chef d\'atelier',
    department: 'Direction',
    avatar: '',
    joinDate: '2020-05-01',
    isActive: true,
  },
  {
    id: 'emp-005',
    name: 'Omar Bouzid',
    role: 'Technicien Diagnostic',
    department: 'Diagnostic',
    avatar: '',
    joinDate: '2022-09-12',
    isActive: true,
  },
  {
    id: 'emp-006',
    name: 'Rachid Khelifi',
    role: 'Peintre Auto',
    department: 'Carrosserie',
    avatar: '',
    joinDate: '2021-11-05',
    isActive: true,
  },
];

export const mockUsers: User[] = [
  { id: 'user-001', email: 'client1@mail.com', name: 'Ahmed Boudiaf', role: 'client' },
  { id: 'user-002', email: 'client2@mail.com', name: 'Fatima Zerhouni', role: 'client' },
  { id: 'user-003', email: 'client3@mail.com', name: 'Nassim Cherif', role: 'client' },
  { id: 'user-004', email: 'manager@automaster.dz', name: 'Directeur AutoMaster', role: 'manager' },
];

function generateReviews(): Review[] {
  const reviews: Review[] = [];
  const comments = [
    'Excellent travail, très professionnel !',
    'Service rapide et de qualité.',
    'Très satisfait du résultat.',
    'Bon travail mais pourrait être plus rapide.',
    'Travail correct, rien à signaler.',
    'Excellent diagnostic, voiture réparée du premier coup.',
    'Très compétent et aimable.',
    'Service moyen, temps d\'attente long.',
    'Parfait ! Je recommande vivement.',
    'Bonne qualité de peinture, finition impeccable.',
    'Travail soigné et prix raisonnable.',
    'Manque de communication, mais bon résultat.',
  ];

  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const clients = ['user-001', 'user-002', 'user-003'];
  const clientNames = ['Ahmed Boudiaf', 'Fatima Zerhouni', 'Nassim Cherif'];

  let reviewId = 1;

  for (const emp of mockEmployees) {
    for (const month of months) {
      // Simulate service completions per month (2-5 per employee)
      const numReviews = Math.floor(Math.random() * 4) + 2;
      for (let i = 0; i < numReviews; i++) {
        const clientIdx = Math.floor(Math.random() * clients.length);
        const day = Math.floor(Math.random() * 28) + 1;

        // Each employee has a base performance level
        let baseRating: number;
        switch (emp.id) {
          case 'emp-001': baseRating = 4.5; break; // Top performer
          case 'emp-002': baseRating = 4.2; break;
          case 'emp-003': baseRating = 3.8; break;
          case 'emp-004': baseRating = 4.7; break; // Best performer
          case 'emp-005': baseRating = 3.5; break;
          case 'emp-006': baseRating = 4.0; break;
          default: baseRating = 3.5;
        }

        // Add some randomness
        const rating = Math.min(5, Math.max(1, Math.round(baseRating + (Math.random() - 0.5) * 2)));

        reviews.push({
          id: `rev-${String(reviewId++).padStart(3, '0')}`,
          employeeId: emp.id,
          employeeName: emp.name,
          receptionRating: rating,
          behaviorRating: Math.min(5, Math.max(1, Math.round(rating + (Math.random() - 0.5)))),
          carExplanation: Math.random() > 0.2,
          transparency: Math.random() > 0.3,
          serviceSpeed: Math.random() > 0.25,
          likedMost: Math.random() > 0.3 ? comments[Math.floor(Math.random() * comments.length)] : '',
          improvement: '',
          firstName: clientNames[clientIdx],
          lastName: '',
          carPurchased: '',
          createdAt: `2025-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T10:00:00Z`,
        });
      }
    }
  }

  return reviews;
}

export const mockReviews: Review[] = generateReviews();

export function generateServices(): Service[] {
  const services: Service[] = [];
  let svcId = 1;

  for (const review of mockReviews) {
    services.push({
      id: `svc-${svcId++}`,
      clientId: review.firstName || 'unknown',
      employeeId: review.employeeId,
      description: 'Service automobile',
      date: review.createdAt,
      isReviewed: true,
    });
  }

  // Add some unreviewed services
  for (const emp of mockEmployees) {
    for (let i = 0; i < 2; i++) {
      const clientIdx = Math.floor(Math.random() * 3);
      services.push({
        id: `svc-unreviewed-${svcId++}`,
        clientId: mockUsers[clientIdx].id,
        employeeId: emp.id,
        description: 'Service en attente d\'évaluation',
        date: '2025-12-20T10:00:00Z',
        isReviewed: false,
      });
    }
  }

  return services;
}

export const mockServices: Service[] = generateServices();
