"use client";

import React, { useState, useEffect } from "react";
import { Employee } from "@/lib/types";
import { 
  createFirestoreEmployee, 
  updateFirestoreEmployee, 
  deleteFirestoreEmployee, 
  subscribeToEmployees 
} from "@/lib/firestore";
import { Plus, Edit2, Trash2, X, AlertTriangle } from "lucide-react";

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({ name: "", role: "مستشار المبيعات" });
  const [isLoading, setIsLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToEmployees((emps) => {
      setEmployees(emps);
    });
    return () => unsubscribe();
  }, []);

  const handleOpenModal = (employee?: Employee) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData({ name: employee.name, role: employee.role });
    } else {
      setEditingEmployee(null);
      setFormData({ name: "", role: "مستشار المبيعات" });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEmployee(null);
    setDeleteId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    setIsLoading(true);
    try {
      if (editingEmployee) {
        await updateFirestoreEmployee(editingEmployee.id, formData);
      } else {
        await createFirestoreEmployee(formData);
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error saving employee:", error);
      alert("حدث خطأ أثناء حفظ بيانات الموظف");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsLoading(true);
    try {
      await deleteFirestoreEmployee(deleteId);
      handleCloseModal();
    } catch (error) {
      console.error("Error deleting employee:", error);
      alert("حدث خطأ أثناء حذف الموظف");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#202020] p-6 lg:p-8 rounded-lg border border-[#2a2a2a] shadow-lg mb-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-white tracking-tight">إدارة الموظفين</h2>
        <button
          onClick={() => handleOpenModal()}
          className="bg-[#68c94f] text-black px-4 py-2 rounded-md font-bold flex items-center gap-2 hover:bg-[#5bb843] transition-colors"
        >
          <Plus className="w-5 h-5" /> إضافة موظف جديد
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b border-[#333]">
              <th className="p-4 text-[#BFBFBF] font-semibold text-sm">الاسم</th>
              <th className="p-4 text-[#BFBFBF] font-semibold text-sm">الدور</th>
              <th className="p-4 text-[#BFBFBF] font-semibold text-sm">تاريخ الانضمام</th>
              <th className="p-4 text-[#BFBFBF] font-semibold text-sm w-32">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="border-b border-[#2a2a2a] hover:bg-[#252525] transition-colors">
                <td className="p-4 font-bold text-white">{emp.name}</td>
                <td className="p-4 text-[#BFBFBF] text-sm">{emp.role}</td>
                <td className="p-4 text-[#BFBFBF] text-sm">{emp.joinDate}</td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => handleOpenModal(emp)}
                      className="text-[#3b82f6] hover:text-[#60a5fa] transition-colors p-1"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setDeleteId(emp.id)}
                      className="text-[#ef4444] hover:text-[#f87171] transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-[#555] font-light">لا توجد بيانات موظفين.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Modal */}
      {isModalOpen && !deleteId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333] rounded-2xl w-full max-w-md p-6 animate-fadeIn shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">{editingEmployee ? "تعديل بيانات الموظف" : "إضافة موظف جديد"}</h3>
              <button onClick={handleCloseModal} className="text-[#555] hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#BFBFBF] uppercase mb-2">اسم الموظف</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#121212] border border-[#333] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#68c94f] transition-colors"
                  placeholder="الاسم الكامل"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#BFBFBF] uppercase mb-2">الدور / المنصب</label>
                <input
                  type="text"
                  required
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full bg-[#121212] border border-[#333] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#68c94f] transition-colors"
                  placeholder="مثال: مستشار المبيعات"
                />
              </div>
              
              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-[#68c94f] text-black font-bold py-3 rounded-lg hover:bg-[#5bb843] transition-colors disabled:opacity-50"
                >
                  {isLoading ? "جاري الحفظ..." : "حفظ"}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-transparent border border-[#333] text-white font-bold py-3 rounded-lg hover:bg-[#252525] transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333] rounded-2xl w-full max-w-sm p-6 text-center animate-fadeIn shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <div className="w-16 h-16 rounded-full border-2 border-[#ef4444] text-[#ef4444] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">تأكيد الحذف</h3>
            <p className="text-[#BFBFBF] text-sm mb-6">هل أنت متأكد من رغبتك في حذف هذا الموظف؟ لا يمكن التراجع عن هذا الإجراء.</p>
            
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={isLoading}
                className="flex-1 bg-[#ef4444] text-white font-bold py-3 rounded-lg hover:bg-[#dc2626] transition-colors disabled:opacity-50"
              >
                {isLoading ? "جاري الحذف..." : "حذف الموظف"}
              </button>
              <button
                onClick={handleCloseModal}
                className="flex-1 bg-transparent border border-[#333] text-white font-bold py-3 rounded-lg hover:bg-[#252525] transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
