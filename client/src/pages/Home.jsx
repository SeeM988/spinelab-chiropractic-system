import { CalendarDays, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/Button.jsx";

export default function Home() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid min-h-[calc(100vh-73px)] max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-pine-700">Johor Bahru Chiropractic Care</p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-ink md:text-6xl">SpineLab Chiropractic Centre</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Evidence-informed chiropractic care for posture, mobility, spine comfort, and everyday movement. Book a visit with a clear time slot and manage your appointments online.
          </p>
          <div className="mt-8 flex flex-col gap-3 text-slate-700">
            <div className="flex gap-3"><MapPin className="mt-1 shrink-0 text-pine-700" size={20} /> 05-01, Blok A, Pusat Komersial Pelangi, Jln Sri Pelangi 4, Taman Pelangi, 80400 Johor Bahru, Johor, Malaysia</div>
            <div className="flex gap-3"><Phone className="mt-1 shrink-0 text-pine-700" size={20} /> +60 11-6988 4619</div>
          </div>
          <div className="mt-8">
            <Link to="/book">
              <Button className="w-full sm:w-auto"><CalendarDays size={18} /> Book Appointment</Button>
            </Link>
          </div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-md bg-slate-900 shadow-soft">
          <img
            alt="Chiropractic treatment room"
            className="absolute inset-0 h-full w-full object-cover opacity-85"
            src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-6 text-white">
            <div className="text-sm uppercase tracking-wide text-pine-100">Clinic Hours</div>
            <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
              <span>Mon-Fri</span><strong>9:00 - 18:00</strong>
              <span>Saturday</span><strong>9:00 - 13:00</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
