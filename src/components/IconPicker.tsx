import React, { useState } from 'react';
import {
  Car, Coffee, ShoppingCart, FileText, Home, Film, ShoppingBag, BookOpen,
  Heart, PiggyBank, MoreHorizontal, Briefcase, Laptop, Building, TrendingUp,
  Plus, Wallet, Building2, Smartphone, CreditCard, Banknote, Landmark,
  Phone, Tag, Utensils, Gamepad2, Music, Plane, Bus, Fuel, Shirt,
  Gift, Baby, Stethoscope, Dumbbell, GraduationCap, Wrench, Zap,
  Wifi, Tv, Newspaper, Pizza, IceCream,
  Search, X, ChevronDown
} from 'lucide-react';

interface IconPickerProps {
  selectedIcon: string;
  onIconSelect: (iconName: string) => void;
  onClose: () => void;
}

const IconPicker: React.FC<IconPickerProps> = ({ selectedIcon, onIconSelect, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const iconCategories = {
    all: 'Semua',
    transport: 'Transportasi',
    food: 'Makanan & Minuman',
    shopping: 'Belanja',
    entertainment: 'Hiburan',
    health: 'Kesehatan',
    education: 'Pendidikan',
    bills: 'Tagihan',
    finance: 'Keuangan',
    work: 'Pekerjaan',
    other: 'Lainnya',
  };

  const availableIcons = [
    { name: 'Car', icon: Car, category: 'transport', label: 'Mobil' },
    { name: 'Bus', icon: Bus, category: 'transport', label: 'Bus' },
    { name: 'Plane', icon: Plane, category: 'transport', label: 'Pesawat' },
    { name: 'Fuel', icon: Fuel, category: 'transport', label: 'Bahan Bakar' },
    { name: 'Coffee', icon: Coffee, category: 'food', label: 'Kopi' },
    { name: 'Utensils', icon: Utensils, category: 'food', label: 'Makanan' },
    { name: 'Pizza', icon: Pizza, category: 'food', label: 'Pizza' },
    { name: 'IceCream', icon: IceCream, category: 'food', label: 'Es Krim' },
    { name: 'ShoppingCart', icon: ShoppingCart, category: 'food', label: 'Belanja Groceries' },
    { name: 'ShoppingBag', icon: ShoppingBag, category: 'shopping', label: 'Belanja' },
    { name: 'Shirt', icon: Shirt, category: 'shopping', label: 'Pakaian' },
    { name: 'Gift', icon: Gift, category: 'shopping', label: 'Hadiah' },
    { name: 'Film', icon: Film, category: 'entertainment', label: 'Film' },
    { name: 'Gamepad2', icon: Gamepad2, category: 'entertainment', label: 'Game' },
    { name: 'Music', icon: Music, category: 'entertainment', label: 'Musik' },
    { name: 'Tv', icon: Tv, category: 'entertainment', label: 'TV' },
    { name: 'Heart', icon: Heart, category: 'health', label: 'Kesehatan' },
    { name: 'Stethoscope', icon: Stethoscope, category: 'health', label: 'Dokter' },
    { name: 'Dumbbell', icon: Dumbbell, category: 'health', label: 'Fitness' },
    { name: 'Baby', icon: Baby, category: 'health', label: 'Bayi' },
    { name: 'BookOpen', icon: BookOpen, category: 'education', label: 'Buku' },
    { name: 'GraduationCap', icon: GraduationCap, category: 'education', label: 'Pendidikan' },
    { name: 'FileText', icon: FileText, category: 'bills', label: 'Tagihan' },
    { name: 'Home', icon: Home, category: 'bills', label: 'Rumah' },
    { name: 'Zap', icon: Zap, category: 'bills', label: 'Listrik' },
    { name: 'Wifi', icon: Wifi, category: 'bills', label: 'Internet' },
    { name: 'Phone', icon: Phone, category: 'bills', label: 'Telepon' },
    { name: 'Wrench', icon: Wrench, category: 'bills', label: 'Perbaikan' },
    { name: 'Wallet', icon: Wallet, category: 'finance', label: 'Dompet' },
    { name: 'PiggyBank', icon: PiggyBank, category: 'finance', label: 'Tabungan' },
    { name: 'TrendingUp', icon: TrendingUp, category: 'finance', label: 'Investasi' },
    { name: 'CreditCard', icon: CreditCard, category: 'finance', label: 'Kartu Kredit' },
    { name: 'Building2', icon: Building2, category: 'finance', label: 'Bank' },
    { name: 'Banknote', icon: Banknote, category: 'finance', label: 'Uang Tunai' },
    { name: 'Landmark', icon: Landmark, category: 'finance', label: 'Bank' },
    { name: 'Smartphone', icon: Smartphone, category: 'finance', label: 'Dompet Digital' },
    { name: 'Briefcase', icon: Briefcase, category: 'work', label: 'Kerja' },
    { name: 'Laptop', icon: Laptop, category: 'work', label: 'Freelance' },
    { name: 'Building', icon: Building, category: 'work', label: 'Bisnis' },
    { name: 'Tag', icon: Tag, category: 'other', label: 'Tag' },
    { name: 'Plus', icon: Plus, category: 'other', label: 'Tambah' },
    { name: 'MoreHorizontal', icon: MoreHorizontal, category: 'other', label: 'Lainnya' },
    { name: 'Newspaper', icon: Newspaper, category: 'other', label: 'Berita' },
  ];

  const filteredIcons = availableIcons.filter((iconData) => {
    const matchesSearch = iconData.label.toLowerCase().includes(searchTerm.toLowerCase()) || iconData.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || iconData.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 dark:bg-black/70 p-4">
      <div className="soft-panel bg-surface w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-soft">
        <div className="flex items-center justify-between p-6 border-b border-line bg-surface-soft">
          <div>
            <p className="text-xs font-bold tracking-normal text-terracotta-deep">Icon Board</p>
            <h3 className="text-2xl font-bold text-ink">Pilih Ikon</h3>
          </div>
          <button onClick={onClose} className="soft-button bg-terracotta-soft p-2 text-ink focus-ring">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 border-b border-line space-y-4 bg-surface-soft">
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-surface-soft border border-line rounded-[10px]"><Search className="text-muted w-4 h-4" /></div>
            <input
              type="text"
              placeholder="Cari ikon..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="soft-input w-full pl-14 pr-4 py-3 text-base font-bold text-ink placeholder:text-muted focus:outline-none"
            />
          </div>

          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="soft-input w-full px-4 py-3 text-base font-bold text-ink appearance-none cursor-pointer focus:outline-none"
            >
              {Object.entries(iconCategories).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none" />
          </div>
        </div>

        <div className="p-6 max-h-96 overflow-y-auto bg-surface">
          {filteredIcons.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-sand mx-auto mb-4" />
              <h4 className="text-xl font-bold text-muted mb-2">Tidak ada ikon</h4>
              <p className="text-muted font-semibold">Coba ubah kata kunci atau kategori.</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
              {filteredIcons.map((iconData, index) => {
                const IconComponent = iconData.icon;
                const isSelected = selectedIcon === iconData.name;
                return (
                  <button
                    key={iconData.name}
                    onClick={() => {
                      onIconSelect(iconData.name);
                      onClose();
                    }}
                    className={`flex flex-col items-center justify-center p-3 rounded-[16px] border transition-all duration-200 group ${isSelected ? 'border-line bg-teal-soft text-ink shadow-soft-sm' : 'border-line bg-surface-soft text-muted'}`}
                    style={{ animationDelay: `${index * 20}ms` }}
                    title={iconData.label}
                  >
                    <IconComponent className="w-6 h-6 mb-1" />
                    <span className="text-xs font-bold text-center leading-tight ">{iconData.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-line bg-surface-soft flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-muted">{filteredIcons.length} ikon tersedia</p>
          <button onClick={onClose} className="soft-button px-6 py-2 bg-slate-soft text-white font-bold ">Tutup</button>
        </div>
      </div>
    </div>
  );
};

export default IconPicker;
