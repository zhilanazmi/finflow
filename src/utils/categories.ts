import { Category } from '../types';

// Mint Money categorical set: hues stay distinguishable in charts while
// leaning green/coral, and each value is deep enough to read as bold text
// on light surfaces and as a chart segment on dark ones. Existing custom
// category colors stored in the database are not changed by this list.
export const defaultCategories: Category[] = [
  { id: '1', name: 'Transportasi', icon: 'Car', color: '#1D7FA8', isCustom: false },
  { id: '2', name: 'Makan & Minum', icon: 'Coffee', color: '#B96A00', isCustom: false },
  { id: '3', name: 'Jajan', icon: 'Cookie', color: '#C93A72', isCustom: false },
  { id: '4', name: 'Belanja Harian', icon: 'ShoppingCart', color: '#0E8A5F', isCustom: false },
  { id: '5', name: 'Tagihan', icon: 'FileText', color: '#D63A26', isCustom: false },
  { id: '6', name: 'Tempat Tinggal', icon: 'Home', color: '#5B54B8', isCustom: false },
  { id: '7', name: 'Hiburan', icon: 'Film', color: '#C75B12', isCustom: false },
  { id: '8', name: 'Belanja Pribadi', icon: 'Bag', color: '#C73E5C', isCustom: false },
  { id: '9', name: 'Pendidikan', icon: 'BookOpen', color: '#5F7A00', isCustom: false },
  { id: '10', name: 'Kesehatan', icon: 'Heart', color: '#C62F3B', isCustom: false },
  { id: '11', name: 'Tabungan', icon: 'PiggyBank', color: '#067A4D', isCustom: false },
  { id: '12', name: 'Lain-lain', icon: 'MoreHorizontal', color: '#5F7A72', isCustom: false },
];

export const incomeCategories: Category[] = [
  { id: 'salary', name: 'Gaji', icon: 'Briefcase', color: '#0E8A5F', isCustom: false },
  { id: 'freelance', name: 'Freelance', icon: 'Laptop', color: '#0B7A63', isCustom: false },
  { id: 'business', name: 'Usaha', icon: 'Building', color: '#1D7FA8', isCustom: false },
  { id: 'bonus', name: 'Bonus', icon: 'TrendingUp', color: '#5F7A00', isCustom: false },
  { id: 'other-income', name: 'Pemasukan Lainnya', icon: 'Plus', color: '#5F7A72', isCustom: false },
];
