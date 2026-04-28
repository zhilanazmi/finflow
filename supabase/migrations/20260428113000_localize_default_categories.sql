/*
  # Localize default categories to Indonesian

  1. Update default category names for new and existing users
  2. Rename existing transaction category labels so reports stay consistent
*/

-- Rename default expense categories
UPDATE categories
SET name = 'Transportasi'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Transport';

UPDATE categories
SET name = 'Makan & Minum'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Food & Drink';

UPDATE categories
SET name = 'Jajan'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Snacks';

UPDATE categories
SET name = 'Belanja Harian'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Groceries';

UPDATE categories
SET name = 'Tagihan'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Bills';

UPDATE categories
SET name = 'Tempat Tinggal'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Rent/Mortgage';

UPDATE categories
SET name = 'Hiburan'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Entertainment';

UPDATE categories
SET name = 'Belanja Pribadi'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Shopping';

UPDATE categories
SET name = 'Pendidikan'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Education';

UPDATE categories
SET name = 'Kesehatan'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Health';

UPDATE categories
SET name = 'Tabungan'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Savings';

UPDATE categories
SET name = 'Lain-lain'
WHERE user_id IS NULL AND is_custom = false AND type = 'expense' AND name = 'Others';

-- Rename default income categories
UPDATE categories
SET name = 'Gaji'
WHERE user_id IS NULL AND is_custom = false AND type = 'income' AND name = 'Salary';

UPDATE categories
SET name = 'Usaha'
WHERE user_id IS NULL AND is_custom = false AND type = 'income' AND name = 'Business';

UPDATE categories
SET name = 'Bonus'
WHERE user_id IS NULL AND is_custom = false AND type = 'income' AND name = 'Investment';

UPDATE categories
SET name = 'Pemasukan Lainnya'
WHERE user_id IS NULL AND is_custom = false AND type = 'income' AND name = 'Other Income';

-- Update existing transactions so category reports keep matching the default category set
UPDATE transactions SET category = 'Transportasi' WHERE category = 'Transport';
UPDATE transactions SET category = 'Makan & Minum' WHERE category = 'Food & Drink';
UPDATE transactions SET category = 'Jajan' WHERE category = 'Snacks';
UPDATE transactions SET category = 'Belanja Harian' WHERE category = 'Groceries';
UPDATE transactions SET category = 'Tagihan' WHERE category = 'Bills';
UPDATE transactions SET category = 'Tempat Tinggal' WHERE category = 'Rent/Mortgage';
UPDATE transactions SET category = 'Hiburan' WHERE category = 'Entertainment';
UPDATE transactions SET category = 'Belanja Pribadi' WHERE category = 'Shopping';
UPDATE transactions SET category = 'Pendidikan' WHERE category = 'Education';
UPDATE transactions SET category = 'Kesehatan' WHERE category = 'Health';
UPDATE transactions SET category = 'Tabungan' WHERE category = 'Savings';
UPDATE transactions SET category = 'Lain-lain' WHERE category = 'Others';
UPDATE transactions SET category = 'Gaji' WHERE category = 'Salary';
UPDATE transactions SET category = 'Usaha' WHERE category = 'Business';
UPDATE transactions SET category = 'Bonus' WHERE category = 'Investment';
UPDATE transactions SET category = 'Pemasukan Lainnya' WHERE category = 'Other Income';
