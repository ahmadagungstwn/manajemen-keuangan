import Swal from 'sweetalert2';
import type { SweetAlertOptions } from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

/**
 * Mendapatkan instance Swal yang sudah dikonfigurasi dengan tema (light/dark)
 * dan gaya Tailwind yang serasi dengan desain antarmuka Keuanganku.
 */
export const getSwal = () => {
  const isDark = document.documentElement.classList.contains('dark');
  
  return Swal.mixin({
    customClass: {
      popup: isDark 
        ? 'bg-zinc-900 border border-zinc-800 text-zinc-50 rounded-2xl shadow-xl font-sans' 
        : 'bg-white border border-zinc-100 text-zinc-900 rounded-2xl shadow-xl font-sans',
      title: 'text-base font-bold text-zinc-800 dark:text-zinc-100',
      htmlContainer: 'text-xs text-zinc-500 dark:text-zinc-400 mt-2',
      confirmButton: 'rounded-xl bg-[#1f665c] hover:bg-[#174d45] text-white px-5 py-2 text-xs font-bold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1f665c]/20 mx-1.5 cursor-pointer',
      cancelButton: 'rounded-xl border border-zinc-200 bg-white dark:border-zinc-850 dark:bg-zinc-950 dark:hover:bg-zinc-900 px-5 py-2 text-xs font-bold text-zinc-650 dark:text-zinc-350 hover:bg-zinc-50 transition-all shadow-sm focus:outline-none mx-1.5 cursor-pointer',
      denyButton: 'rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 px-5 py-2 text-xs font-bold transition-all shadow-sm focus:outline-none mx-1.5 cursor-pointer',
      input: 'w-full rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-[#1f665c] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50'
    },
    buttonsStyling: false,
  });
};

/**
 * Helper untuk memunculkan alert biasa.
 */
export const fireAlert = (options: SweetAlertOptions) => {
  return getSwal().fire(options);
};

/**
 * Helper untuk memunculkan konfirmasi hapus atau tindakan krusial lainnya.
 * Meniru perilaku window.confirm secara asinkronus.
 */
export const fireConfirm = async (
  title: string,
  text: string,
  confirmButtonText = 'Ya, Hapus',
  cancelButtonText = 'Batal'
): Promise<boolean> => {
  const result = await getSwal().fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true, // Tombol batal di kiri, konfirmasi di kanan
  });
  
  return result.isConfirmed;
};

/**
 * Helper untuk memunculkan Toast notification kecil di pojok kanan atas.
 * Berguna untuk notifikasi sukses/gagal non-blocking setelah tambah, edit, atau hapus data.
 */
export const fireToast = (
  icon: 'success' | 'error' | 'warning' | 'info',
  title: string
) => {
  const isDark = document.documentElement.classList.contains('dark');
  
  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    width: 'auto',
    padding: '0.75rem 1rem',
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
    customClass: {
      popup: isDark 
        ? 'bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-xl shadow-lg font-sans' 
        : 'bg-white border border-zinc-100 text-zinc-900 rounded-xl shadow-lg font-sans',
      title: 'text-sm font-bold text-zinc-700 dark:text-zinc-200',
      timerProgressBar: 'bg-[#1f665c]',
    },
    buttonsStyling: false,
  });

  return Toast.fire({
    icon,
    title,
  });
};
