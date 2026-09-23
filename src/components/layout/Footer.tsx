import { Link } from "react-router";

const FOOTER_SECTIONS = [
  {
    title: "Services",
    links: [
      { label: "AI Service Finder", to: "/recommend" },
      { label: "Services Directory", to: "/services" },
      { label: "Book an Appointment", to: "/appointments" },
      { label: "Payments & Checkout", to: "/services" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Report a Grievance", to: "/grievances" },
      { label: "My Dashboard", to: "/dashboard" },
      { label: "Preferences", to: "/profile" },
      { label: "About CITYServ", to: "/about" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", to: "/auth" },
      { label: "Admin Console", to: "/admin" },
      { label: "How It Works", to: "/about#how" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-[#050508]">
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-10 pt-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.2fr_repeat(3,1fr)]">
          <div>
            <Link to="/" className="flex items-center gap-2.5" aria-label="CITYServ home">
              <span className="grid size-8 place-items-center rounded-[6px] bg-[#6366f1] font-mono text-[11px] font-bold text-white">
                C
              </span>
              <span className="text-[15px] font-semibold tracking-[0.08em] text-white">
                CITY<span className="text-[#a5b4fc]">SERV</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/45">
              An intelligent interface for navigating your city — services,
              documents, appointments, and grievances in one place.
            </p>
            <div className="mt-6 flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/30">
              <span>System status · ● Online</span>
              <span>AI Engine · Ready</span>
              <span>Helpline · 1800-CITY-311</span>
            </div>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title}>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/40">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="group relative text-sm text-white/60 transition-colors hover:text-white"
                    >
                      {link.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#6366f1] transition-all duration-300 group-hover:w-full" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Giant wordmark */}
        <div aria-hidden className="pointer-events-none mt-16 select-none">
          <p className="bg-gradient-to-b from-white/[0.07] to-transparent bg-clip-text text-center text-[clamp(4rem,14vw,12rem)] font-bold leading-none tracking-tight text-transparent">
            CITYSERV
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/30">
            © {new Date().getFullYear()} CITYServ — demonstration platform, mock data only
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/30">
            Not an official government website
          </p>
        </div>
      </div>
    </footer>
  );
}
