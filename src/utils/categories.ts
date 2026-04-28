import { Category } from '../types';

export const defaultCategories: Category[] = [
  { id: '1', name: 'Transportasi', icon: 'Car', color: '#3B82F6', isCustom: false },
  { id: '2', name: 'Makan & Minum', icon: 'Coffee', color: '#F59E0B', isCustom: false },
  { id: '3', name: 'Jajan', icon: 'Cookie', color: '#EC4899', isCustom: false },
  { id: '4', name: 'Belanja Harian', icon: 'ShoppingCart', color: '#10B981', isCustom: false },
  { id: '5', name: 'Tagihan', icon: 'FileText', color: '#EF4444', isCustom: false },
  { id: '6', name: 'Tempat Tinggal', icon: 'Home', color: '#8B5CF6', isCustom: false },
  { id: '7', name: 'Hiburan', icon: 'Film', color: '#F97316', isCustom: false },
  { id: '8', name: 'Belanja Pribadi', icon: 'Bag', color: '#06B6D4', isCustom: false },
  { id: '9', name: 'Pendidikan', icon: 'BookOpen', color: '#84CC16', isCustom: false },
  { id: '10', name: 'Kesehatan', icon: 'Heart', color: '#EF4444', isCustom: false },
  { id: '11', name: 'Tabungan', icon: 'PiggyBank', color: '#22C55E', isCustom: false },
  { id: '12', name: 'Lain-lain', icon: 'MoreHorizontal', color: '#6B7280', isCustom: false },
];

export const incomeCategories: Category[] = [
  { id: 'salary', name: 'Gaji', icon: 'Briefcase', color: '#10B981', isCustom: false },
  { id: 'freelance', name: 'Freelance', icon: 'Laptop', color: '#3B82F6', isCustom: false },
  { id: 'business', name: 'Usaha', icon: 'Building', color: '#8B5CF6', isCustom: false },
  { id: 'bonus', name: 'Bonus', icon: 'TrendingUp', color: '#F59E0B', isCustom: false },
  { id: 'other-income', name: 'Pemasukan Lainnya', icon: 'Plus', color: '#6B7280', isCustom: false },
];
