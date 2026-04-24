'use client';

import React, { useState, useEffect } from 'react';
import EmployeeCard from '@/components/EmployeeCard';
import { getFirestoreEmployees, getFirestoreReviews } from '@/lib/firestore';
import { Employee, Review } from '@/lib/types';
import { translations } from '@/lib/i18n';

export default function EmployeesPage() {
  const t = translations.ar;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('الكل');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empData, revData] = await Promise.all([
          getFirestoreEmployees(),
          getFirestoreReviews()
        ]);
        setEmployees(empData);
        setReviews(revData);
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const departments = ['الكل', 'ميكانيك', 'كهرباء', 'هيكل', 'تشخيص', 'إدارة', 'مبيعات', 'استقبال', 'تمويل'];

  const filteredEmployees = employees.filter(emp => {
    // Basic mapping for filtering if database has French names
    const deptMap: {[key: string]: string} = {
      'Mécanique': 'ميكانيك',
      'Électricité': 'كهرباء',
      'Carrosserie': 'هيكل',
      'Diagnostic': 'تشخيص',
      'Direction': 'إدارة',
      'Ventes': 'مبيعات',
      'Accueil': 'استقبال',
      'Financement': 'تمويل'
    };
    
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         emp.role.toLowerCase().includes(searchTerm.toLowerCase());
    const arDept = deptMap[emp.department] || emp.department;
    const matchesDept = selectedDept === 'الكل' || arDept === selectedDept || emp.department === selectedDept;
    
    return matchesSearch && matchesDept;
  });
  
  if (loading) {
    return (
      <div className="section" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-header">
        <span className="section-label">{t.employees}</span>
        <h1 className="section-title">{t.choose_employee}</h1>
        <p className="section-desc">
          {t.step1_desc}
        </p>
      </div>

      <div className="dashboard-filters" style={{ justifyContent: 'center', marginBottom: 48, gap: 16 }}>
        <input
          type="text"
          placeholder={t.search_placeholder}
          className="filter-select"
          style={{ width: '100%', maxWidth: 400 }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select 
          className="filter-select"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          {departments.map(dept => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

      {filteredEmployees.length > 0 ? (
        <div className="employee-grid">
          {filteredEmployees.map(emp => (
            <EmployeeCard 
              key={emp.id} 
              employee={emp} 
              reviews={reviews} 
            />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--grey-400)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <p>{t.no_employee_found}</p>
          <button 
            className="btn-secondary-neon" 
            style={{ marginTop: 16 }}
            onClick={() => { setSearchTerm(''); setSelectedDept('الكل'); }}
          >
            {t.reset_filters}
          </button>
        </div>
      )}
    </div>
  );
}
