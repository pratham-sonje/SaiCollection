import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function AnnouncementBar() {
  const { storeSettings } = useStore();

  return (
    <div className="bg-[#111111] text-[#F7F6F2] dark:bg-[#0A0A0A] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-2 text-center">
        <Link
          to="/shop"
          className="text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-white/85 hover:text-[#C6A46C] transition-colors line-clamp-1"
        >
          {storeSettings.announcementText}
        </Link>
      </div>
    </div>
  );
}
