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
    color: '#16C784',
    type: 'expense' as 'expense' | 'income',
  });
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<{
    category: Category;
    isIncome: boolean;
    name: string;
    color: string;
  } | null>(null);

  const predefinedColors = ['#16C784', '#0B7A63', '#C6F24E', '#FF6B57', '#FF8A7A', '#1D7FA8', '#5F7A00', '#5F7A72', '#C93A72', '#B96A00'];

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-surface-soft rounded w-1/3 mb-4"></div>
          <div className="h-40 bg-surface-soft rounded-[24px] mb-6"></div>
          <div className="h-60 bg-surface-soft rounded-[24px]"></div>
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
      setNewCategory({ name: '', icon: 'Tag', color: '#16C784', type: 'expense' });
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
    <div className="soft-card bg-surface p-4 sm:p-5 fade-in" style={{ animationDelay: `${index * 50}ms` }}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-[16px] border border-line" style={{ backgroundColor: category.color }} />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-ink truncate">{category.name}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border border-line ${isIncome ? 'bg-teal-soft text-ink' : 'bg-terracotta-soft text-ink'}`}>
              {isIncome ? 'Pemasukan' : 'Pengeluaran'}
            </span>
            {category.isCustom && <span className="text-xs font-bold px-2.5 py-1 rounded-full border border-line bg-mustard text-ink">Kustom</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditingCategory({ category, isIncome, name: category.name, color: category.color })}
            className="soft-button bg-teal-soft p-2 text-ink focus-ring"
            title="Edit kategori"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteCategory(category.id, isIncome, category.name)}
            className="soft-button bg-terracotta-soft p-2 text-ink focus-ring"
            title="Hapus kategori"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 text-ink">
      <div className="fade-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="soft-card bg-slate-soft p-4 rounded-[20px]">
            <SettingsIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-normal text-terracotta-deep">Control Board</p>
            <h2 className="text-4xl sm:text-3xl font-bold tracking-tight">Pengaturan Kategori</h2>
            <p className="text-base font-semibold text-muted">Yang penting ditaruh depan: tambah kategori, edit, hapus, bedakan pemasukan vs pengeluaran.</p>
          </div>
        </div>
      </div>

      <div className="soft-panel bg-mustard-soft p-6 sm:p-8 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold tracking-normal text-terracotta-deep mb-2">Highlight Utama</p>
            <h3 className="text-2xl font-bold text-ink">Kelola Struktur Kategori</h3>
            <p className="text-muted mt-2 font-semibold">{categories.length} kategori pengeluaran • {incomeCategories.length} kategori pemasukan</p>
          </div>

          <button
            onClick={() => setShowAddCategory(!showAddCategory)}
            className="soft-button inline-flex items-center justify-between gap-3 px-6 py-4 bg-teal text-white font-bold tracking-normal self-start"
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
        <div className="soft-panel bg-surface-soft p-6 sm:p-8 slide-in">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <p className="text-xs font-bold tracking-normal text-terracotta-deep">Form Kategori</p>
              <h3 className="text-2xl font-bold text-ink">Tambah Kategori Kustom</h3>
            </div>
            <div className="soft-card bg-mustard px-4 py-3 text-sm font-bold text-ink self-start">Primary action: simpan kategori</div>
          </div>

          <form onSubmit={handleAddCategory} className="space-y-6">
            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Nama Kategori</label>
              <input
                type="text"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="soft-input w-full px-5 py-4 text-lg font-bold text-ink placeholder:text-muted focus:outline-none"
                placeholder="Contoh: langganan, hadiah, freelance"
                required
              />
            </div>

            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Jenis Kategori</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setNewCategory({ ...newCategory, type: 'expense' })}
                  className={`rounded-[18px] border p-4 text-left ${newCategory.type === 'expense' ? 'border-line bg-terracotta-soft shadow-soft-sm' : 'border-line bg-surface-soft'}`}
                >
                  <p className="font-bold text-ink">Pengeluaran</p>
                  <p className="text-sm font-semibold text-muted mt-1">Pakai untuk biaya, tagihan, belanja.</p>
                </button>
                <button
                  type="button"
                  onClick={() => setNewCategory({ ...newCategory, type: 'income' })}
                  className={`rounded-[18px] border p-4 text-left ${newCategory.type === 'income' ? 'border-line bg-teal-soft shadow-soft-sm' : 'border-line bg-surface-soft'}`}
                >
                  <p className="font-bold text-ink">Pemasukan</p>
                  <p className="text-sm font-semibold text-muted mt-1">Pakai untuk gaji, bonus, proyek.</p>
                </button>
              </div>
            </div>

            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Warna</label>
              <div className="grid grid-cols-5 sm:flex sm:flex-wrap gap-3">
                {predefinedColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewCategory({ ...newCategory, color })}
                    className={`w-12 h-12 rounded-[16px] border transition-all duration-200 ${newCategory.color === color ? 'border-line scale-110 shadow-soft-sm' : 'border-line'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" className="soft-button flex-1 py-5 bg-terracotta text-white font-bold text-lg tracking-normal">Tambah Kategori</button>
              <button type="button" onClick={() => setShowAddCategory(false)} className="soft-button px-8 py-5 bg-surface-soft text-ink font-bold tracking-normal">Batal</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="soft-panel bg-surface p-6 sm:p-8 fade-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-4 mb-6">
            <div className="soft-card bg-terracotta-soft p-3 rounded-[18px]"><Palette className="w-6 h-6 text-ink" /></div>
            <div>
              <h3 className="text-2xl font-bold text-ink">Kategori Pengeluaran</h3>
              <p className="text-sm font-semibold text-muted">Kategori biaya rutin dan belanja.</p>
            </div>
          </div>
          <div className="space-y-3">
            {categories.map((category, index) => <CategoryItem key={category.id} category={category} isIncome={false} index={index} />)}
          </div>
        </div>

        <div className="soft-panel bg-surface p-6 sm:p-8 fade-in" style={{ animationDelay: '250ms' }}>
          <div className="flex items-center gap-4 mb-6">
            <div className="soft-card bg-teal-soft p-3 rounded-[18px]"><Palette className="w-6 h-6 text-ink" /></div>
            <div>
              <h3 className="text-2xl font-bold text-ink">Kategori Pemasukan</h3>
              <p className="text-sm font-semibold text-muted">Kategori pendapatan utama dan sampingan.</p>
            </div>
          </div>
          <div className="space-y-3">
            {incomeCategories.map((category, index) => <CategoryItem key={category.id} category={category} isIncome={true} index={index} />)}
          </div>
        </div>
      </div>

      <div className="soft-panel bg-surface-soft p-6 sm:p-8 fade-in" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center gap-4 mb-6">
          <div className="soft-card bg-slate-soft p-3 rounded-[18px]"><SettingsIcon className="w-6 h-6 text-white" /></div>
          <h3 className="text-2xl font-bold text-ink">Informasi Aplikasi</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="soft-card bg-surface px-5 py-4 flex items-center justify-between gap-4">
            <span className="font-bold text-ink">Versi Aplikasi</span>
            <span className="font-semibold text-muted">2.0.3</span>
          </div>
          <div className="soft-card bg-surface px-5 py-4 flex items-center justify-between gap-4">
            <span className="font-bold text-ink">Mata Uang</span>
            <span className="font-semibold text-muted">Rupiah (IDR)</span>
          </div>
        </div>
      </div>

      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 dark:bg-black/70 p-4">
          <div className="soft-panel bg-surface p-6 sm:p-8 mx-4 w-full max-w-md shadow-soft">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-ink">Edit Kategori</h3>
              <button onClick={() => setEditingCategory(null)} className="soft-button bg-terracotta-soft p-2 text-ink focus-ring">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditCategory} className="space-y-6">
              <div>
                <label className="block text-sm font-bold tracking-normal text-muted mb-3">Nama Kategori</label>
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="soft-input w-full px-4 py-3 text-base font-bold text-ink focus:outline-none"
                  placeholder="Masukkan nama kategori"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold tracking-normal text-muted mb-3">Warna</label>
                <div className="grid grid-cols-5 gap-3">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setEditingCategory({ ...editingCategory, color })}
                      className={`w-12 h-12 rounded-[16px] border transition-all duration-200 ${editingCategory.color === color ? 'border-line scale-110 shadow-soft-sm' : 'border-line'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="soft-button flex-1 py-3 bg-teal text-white font-bold ">Simpan</button>
                <button type="button" onClick={() => setEditingCategory(null)} className="soft-button px-6 py-3 bg-surface-soft text-ink font-bold ">Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
