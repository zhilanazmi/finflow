import React, { useState } from 'react';
import { Trash2, Plus, Palette, ChevronDown, Settings as SettingsIcon, Edit2, X } from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { Category } from '../types';

const Settings: React.FC = () => {
  const { addCategory, updateCategory, deleteCategory, categories, incomeCategories, loading } = useBudget();
  const { showToast } = useToast();
  const [newCategory, setNewCategory] = useState({
    name: '',
    icon: 'Tag',
    color: '#4F7C82',
    type: 'expense' as 'expense' | 'income',
  });
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<{
    category: Category;
    isIncome: boolean;
    name: string;
    color: string;
  } | null>(null);

  const predefinedColors = ['#4F7C82', '#87986A', '#E9B44C', '#CB6D51', '#D9867C', '#7E8C65', '#B5835A', '#C8B79C', '#6D7D8C', '#A56B5F'];

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-[#eadfc7] rounded w-1/3 mb-4"></div>
          <div className="h-40 bg-[#eadfc7] rounded-[24px] mb-6"></div>
          <div className="h-60 bg-[#eadfc7] rounded-[24px]"></div>
        </div>
      </div>
    );
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;

    try {
      await addCategory(
        {
          name: newCategory.name.trim(),
          icon: newCategory.icon,
          color: newCategory.color,
          isCustom: true,
        },
        newCategory.type === 'income'
      );
      setNewCategory({ name: '', icon: 'Tag', color: '#4F7C82', type: 'expense' });
      setShowAddCategory(false);
      showToast('Kategori berhasil ditambahkan!', 'success');
    } catch {
      showToast('Gagal menambahkan kategori. Silakan coba lagi.', 'error');
    }
  };

  const handleEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    try {
      await updateCategory(
        editingCategory.category.id,
        {
          name: editingCategory.name.trim(),
          color: editingCategory.color,
        },
        editingCategory.isIncome
      );
      setEditingCategory(null);
      showToast('Kategori berhasil diperbarui!', 'success');
    } catch {
      showToast('Gagal memperbarui kategori. Silakan coba lagi.', 'error');
    }
  };

  const handleDeleteCategory = async (categoryId: string, isIncome: boolean, categoryName: string) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus kategori "${categoryName}"?`)) return;

    try {
      await deleteCategory(categoryId, isIncome);
      showToast('Kategori berhasil dihapus!', 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Gagal menghapus kategori. Silakan coba lagi.';
      showToast(errorMessage, 'error');
    }
  };

  const CategoryItem = ({ category, isIncome, index }: { category: Category; isIncome: boolean; index: number }) => (
    <div className="neo-card bg-[#fff8ea] p-4 sm:p-5 fade-in" style={{ animationDelay: `${index * 50}ms` }}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-[16px] border-[3px] border-[#221f1a]" style={{ backgroundColor: category.color }} />
        <div className="flex-1 min-w-0">
          <p className="font-black uppercase text-[#221f1a] truncate">{category.name}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs font-black uppercase px-2.5 py-1 rounded-full border-[2px] border-[#221f1a] ${isIncome ? 'bg-[#d7e6df] text-[#221f1a]' : 'bg-[#f2c1af] text-[#221f1a]'}`}>
              {isIncome ? 'Pemasukan' : 'Pengeluaran'}
            </span>
            {category.isCustom && <span className="text-xs font-black uppercase px-2.5 py-1 rounded-full border-[2px] border-[#221f1a] bg-[#f9d66f] text-[#221f1a]">Kustom</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditingCategory({ category, isIncome, name: category.name, color: category.color })}
            className="neo-button bg-[#d7e6df] p-2 text-[#221f1a] focus-ring"
            title="Edit kategori"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteCategory(category.id, isIncome, category.name)}
            className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring"
            title="Hapus kategori"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 text-[#221f1a]">
      <div className="fade-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="neo-card bg-[#6d7d8c] p-4 rounded-[20px]">
            <SettingsIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c]">Control Board</p>
            <h2 className="text-4xl sm:text-3xl font-black uppercase tracking-tight">Pengaturan Kategori</h2>
            <p className="text-base font-semibold text-[#5f5649]">Yang penting ditaruh depan: tambah kategori, edit, hapus, bedakan pemasukan vs pengeluaran.</p>
          </div>
        </div>
      </div>

      <div className="neo-panel bg-[#fff1c9] p-6 sm:p-8 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#8e5a3c] mb-2">Highlight Utama</p>
            <h3 className="text-2xl font-black uppercase text-[#221f1a]">Kelola Struktur Kategori</h3>
            <p className="text-[#6f6659] mt-2 font-semibold">{categories.length} kategori pengeluaran • {incomeCategories.length} kategori pemasukan</p>
          </div>

          <button
            onClick={() => setShowAddCategory(!showAddCategory)}
            className="neo-button inline-flex items-center justify-between gap-3 px-6 py-4 bg-[#4f7c82] text-[#fff8ea] font-black uppercase tracking-[0.08em] self-start"
          >
            <div className="flex items-center gap-3">
              <Plus className="w-5 h-5" />
              <span>Tambah Kategori</span>
            </div>
            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${showAddCategory ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {showAddCategory && (
        <div className="neo-panel bg-[#fff4d6] p-6 sm:p-8 slide-in">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#8e5a3c]">Form Kategori</p>
              <h3 className="text-2xl font-black uppercase text-[#221f1a]">Tambah Kategori Kustom</h3>
            </div>
            <div className="neo-card bg-[#f9d66f] px-4 py-3 text-sm font-black text-[#221f1a] self-start">Primary action: simpan kategori</div>
          </div>

          <form onSubmit={handleAddCategory} className="space-y-6">
            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Nama Kategori</label>
              <input
                type="text"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="neo-input w-full px-5 py-4 text-lg font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none"
                placeholder="Contoh: langganan, hadiah, freelance"
                required
              />
            </div>

            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Jenis Kategori</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setNewCategory({ ...newCategory, type: 'expense' })}
                  className={`rounded-[18px] border-[3px] p-4 text-left ${newCategory.type === 'expense' ? 'border-[#221f1a] bg-[#f2c1af] shadow-[4px_4px_0_0_#221f1a]' : 'border-[#221f1a] bg-[#fff3dc]'}`}
                >
                  <p className="font-black uppercase text-[#221f1a]">Pengeluaran</p>
                  <p className="text-sm font-semibold text-[#5f5649] mt-1">Pakai untuk biaya, tagihan, belanja.</p>
                </button>
                <button
                  type="button"
                  onClick={() => setNewCategory({ ...newCategory, type: 'income' })}
                  className={`rounded-[18px] border-[3px] p-4 text-left ${newCategory.type === 'income' ? 'border-[#221f1a] bg-[#d7e6df] shadow-[4px_4px_0_0_#221f1a]' : 'border-[#221f1a] bg-[#fff3dc]'}`}
                >
                  <p className="font-black uppercase text-[#221f1a]">Pemasukan</p>
                  <p className="text-sm font-semibold text-[#5f5649] mt-1">Pakai untuk gaji, bonus, proyek.</p>
                </button>
              </div>
            </div>

            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Warna</label>
              <div className="grid grid-cols-5 sm:flex sm:flex-wrap gap-3">
                {predefinedColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewCategory({ ...newCategory, color })}
                    className={`w-12 h-12 rounded-[16px] border-[3px] transition-all duration-200 ${newCategory.color === color ? 'border-[#221f1a] scale-110 shadow-[4px_4px_0_0_#221f1a]' : 'border-[#221f1a]'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" className="neo-button flex-1 py-5 bg-[#cb6d51] text-[#fff8ea] font-black text-lg uppercase tracking-[0.08em]">Tambah Kategori</button>
              <button type="button" onClick={() => setShowAddCategory(false)} className="neo-button px-8 py-5 bg-[#f5e8cb] text-[#221f1a] font-black uppercase tracking-[0.08em]">Batal</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="neo-panel bg-[#fff8ea] p-6 sm:p-8 fade-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-4 mb-6">
            <div className="neo-card bg-[#f2c1af] p-3 rounded-[18px]"><Palette className="w-6 h-6 text-[#221f1a]" /></div>
            <div>
              <h3 className="text-2xl font-black uppercase text-[#221f1a]">Kategori Pengeluaran</h3>
              <p className="text-sm font-semibold text-[#5f5649]">Kategori biaya rutin dan belanja.</p>
            </div>
          </div>
          <div className="space-y-3">
            {categories.map((category, index) => <CategoryItem key={category.id} category={category} isIncome={false} index={index} />)}
          </div>
        </div>

        <div className="neo-panel bg-[#fff8ea] p-6 sm:p-8 fade-in" style={{ animationDelay: '250ms' }}>
          <div className="flex items-center gap-4 mb-6">
            <div className="neo-card bg-[#d7e6df] p-3 rounded-[18px]"><Palette className="w-6 h-6 text-[#221f1a]" /></div>
            <div>
              <h3 className="text-2xl font-black uppercase text-[#221f1a]">Kategori Pemasukan</h3>
              <p className="text-sm font-semibold text-[#5f5649]">Kategori pendapatan utama dan sampingan.</p>
            </div>
          </div>
          <div className="space-y-3">
            {incomeCategories.map((category, index) => <CategoryItem key={category.id} category={category} isIncome={true} index={index} />)}
          </div>
        </div>
      </div>

      <div className="neo-panel bg-[#f7ebd3] p-6 sm:p-8 fade-in" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center gap-4 mb-6">
          <div className="neo-card bg-[#6d7d8c] p-3 rounded-[18px]"><SettingsIcon className="w-6 h-6 text-white" /></div>
          <h3 className="text-2xl font-black uppercase text-[#221f1a]">Informasi Aplikasi</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="neo-card bg-[#fff8ea] px-5 py-4 flex items-center justify-between gap-4">
            <span className="font-black uppercase text-[#221f1a]">Versi Aplikasi</span>
            <span className="font-semibold text-[#5f5649]">1.0.1</span>
          </div>
          <div className="neo-card bg-[#fff8ea] px-5 py-4 flex items-center justify-between gap-4">
            <span className="font-black uppercase text-[#221f1a]">Mata Uang</span>
            <span className="font-semibold text-[#5f5649]">Rupiah (IDR)</span>
          </div>
        </div>
      </div>

      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#221f1a]/60 p-4">
          <div className="neo-panel bg-[#fff8ea] p-6 sm:p-8 mx-4 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-black uppercase text-[#221f1a]">Edit Kategori</h3>
              <button onClick={() => setEditingCategory(null)} className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditCategory} className="space-y-6">
              <div>
                <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Nama Kategori</label>
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="neo-input w-full px-4 py-3 text-base font-bold text-[#221f1a] focus:outline-none"
                  placeholder="Masukkan nama kategori"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Warna</label>
                <div className="grid grid-cols-5 gap-3">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setEditingCategory({ ...editingCategory, color })}
                      className={`w-12 h-12 rounded-[16px] border-[3px] transition-all duration-200 ${editingCategory.color === color ? 'border-[#221f1a] scale-110 shadow-[4px_4px_0_0_#221f1a]' : 'border-[#221f1a]'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="neo-button flex-1 py-3 bg-[#4f7c82] text-[#fff8ea] font-black uppercase">Simpan</button>
                <button type="button" onClick={() => setEditingCategory(null)} className="neo-button px-6 py-3 bg-[#f5e8cb] text-[#221f1a] font-black uppercase">Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
