import { Landmark, Mail, MapPin, Phone } from "lucide-react";

import { Link } from "react-router";

const FOOTER_SECTIONS = [
  {
    title: "Services",
    links: [
      { label: "Find a Service", to: "/recommend" },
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
    <footer className="border-t border-border/70 bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-chart-2 text-white">
                <Landmark className="size-5" />
              </span>            <span className="text-[15px] font-bold tracking-tight">
              CITY<span className="text-primary">Serv</span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Assistance in choosing the right government service — matched to
              your needs, with appointments, payments, and follow-up built in.
            </p>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold">{section.title}</h3>
              <ul className="mt-3 space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} CITYServ — a demonstration service
            platform. Mock data only; not an official government website.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-3.5" /> Helpline 1800-CITY-311
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="size-3.5" /> help@cityserv.gov
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" /> City Hall, Ward 1
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
