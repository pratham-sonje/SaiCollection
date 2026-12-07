import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-28 text-center space-y-6">
      <p className="text-xs uppercase tracking-[0.3em] text-[#C6A46C] font-semibold">
        404 Error
      </p>
      <h1 className="font-editorial text-5xl sm:text-7xl font-semibold">
        Page Not Found
      </h1>
      <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
        The look or garment page you requested has moved or is no longer
        available in this season’s archive.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.22em] font-semibold"
      >
        Return Home <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
