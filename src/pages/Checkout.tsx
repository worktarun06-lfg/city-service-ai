import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getServiceById } from "@/data/services";
import { KEYS, createPayment, readStorage, type PaymentRecord } from "@/lib/storage";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CircleDollarSign,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  Receipt,
  Smartphone,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Link } from "react-router";
import { toast } from "sonner";

// Flat demo fee per service category, in rupees
const CATEGORY_FEES: Record<string, number> = {
  "Identity & Certificates": 50,
  "Property & Housing": 200,
  "Transport": 200,
  "Utilities": 500,
  "Health Services": 0,
  "Education": 0,
  "Waste Management": 0,
  "Roads & Infrastructure": 0,
  "Taxes & Payments": 0,
  "Licences & Permits": 500,
  "Social Welfare": 0,
  "Public Safety": 100,
};

function estimateFee(category: string): number {
  return CATEGORY_FEES[category] ?? 100;
}

type Method = "upi" | "card" | "netbanking";

export default function Checkout() {
  const [params] = useSearchParams();
  const serviceId = params.get("service") ?? "";
  const service = serviceId ? getServiceById(serviceId) : undefined;
  const [method, setMethod] = useState<Method>("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [bank, setBank] = useState("");
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  const [, setPayments] = useState<PaymentRecord[]>(() =>
    readStorage<PaymentRecord[]>(KEYS.payments, []),
  );

  // Re-sync stored payments when a new one lands
  useEffect(() => {
    setPayments(readStorage<PaymentRecord[]>(KEYS.payments, []));
  }, [receipt]);

  if (!service) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Receipt className="size-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Nothing to check out</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose a service first, then start its payment from the service page.
        </p>
        <Button className="mt-6" onClick={() => (window.location.href = "/services")}>
          Browse services
        </Button>
      </div>
    );
  }

  const fee = estimateFee(service.category);
  const convenience = fee > 0 ? Math.round(fee * 0.02) : 0;
  const total = fee + convenience;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === "upi" && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
      toast.error("Enter a valid UPI ID, e.g. name@bank.");
      return;
    }
    if (method === "card") {
      if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ""))) {
        toast.error("Enter a valid 16-digit card number.");
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) {
        toast.error("Enter expiry as MM/YY.");
        return;
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        toast.error("Enter the 3 or 4 digit CVV.");
        return;
      }
    }
    if (method === "netbanking" && !bank) {
      toast.error("Choose your bank.");
      return;
    }

    setPaying(true);
    setTimeout(() => {
      const record = createPayment({
        serviceId: service.id,
        serviceName: service.name,
        category: service.category,
        description: `${service.name} fee`,
        amount: total,
        method,
      });
      setPaying(false);
      setReceipt(record);
      toast.success("Payment successful", {
        description: `₹${total.toLocaleString("en-IN")} paid · Ref ${record.id}`,
      });
    }, 1600);
  };

  // ---------------- Receipt view ----------------
  if (receipt) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-14 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm">
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <BadgeCheck className="size-7" />
            </span>
            <h1 className="text-xl font-bold text-emerald-900">Payment successful</h1>
            <p className="text-sm text-emerald-800/80">
              Your receipt is below. A copy has been emailed to you.
            </p>
            <div className="mt-2 w-full rounded-xl border border-emerald-300 bg-white p-5 text-left text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Receipt</span>
                <span className="font-mono font-bold">{receipt.id}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Transaction ref</span>
                <span className="font-mono">{receipt.reference}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Service</span>
                <span className="text-right font-semibold">{receipt.serviceName}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="font-semibold uppercase">{receipt.method}</span>
              </div>
              <div className="mt-3 border-t border-emerald-200 pt-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Service fee</span>
                  <span>₹{fee.toLocaleString("en-IN")}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Convenience charge</span>
                  <span>₹{convenience.toLocaleString("en-IN")}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-base font-bold text-emerald-900">
                  <span>Total paid</span>
                  <span>₹{receipt.amount.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Button className="gap-2 bg-gradient-to-r from-primary to-chart-2" onClick={() => window.print()}>
                <Receipt className="size-4" />
                Print receipt
              </Button>
              <Button variant="outline" onClick={() => (window.location.href = "/dashboard")}>
                Go to dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- Checkout view ----------------
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link
        to={`/services/${service.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to {service.name}
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Checkout</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Secure government fee payment. This demo simulates the payment gateway —
        no real money moves.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-5">
        {/* Summary */}
        <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm md:col-span-2">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <CircleDollarSign className="size-4.5 text-primary" />
            Order summary
          </h2>
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-border/60 bg-muted/30 p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <service.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug">{service.name}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                <Building2 className="size-3" />
                {service.department}
              </p>
            </div>
          </div>
          <dl className="mt-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Service fee</dt>
              <dd>₹{fee.toLocaleString("en-IN")}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Convenience charge (2%)</dt>
              <dd>₹{convenience.toLocaleString("en-IN")}</dd>
            </div>
            <div className="mt-1 flex justify-between border-t border-border/60 pt-2 text-base font-bold">
              <dt>Total</dt>
              <dd>₹{total.toLocaleString("en-IN")}</dd>
            </div>
          </dl>
          <Badge variant="secondary" className="mt-4 gap-1">
            <Lock className="size-3" />
            256-bit simulated encryption
          </Badge>
        </section>

        {/* Payment form */}
        <form
          onSubmit={handlePay}
          className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm md:col-span-3"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <CreditCard className="size-4.5 text-primary" />
            Payment method
          </h2>

          {/* Method tabs */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(
              [
                { key: "upi", label: "UPI", icon: Smartphone },
                { key: "card", label: "Card", icon: CreditCard },
                { key: "netbanking", label: "Net banking", icon: Landmark },
              ] as const
            ).map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMethod(m.key)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium transition-all",
                  method === m.key
                    ? "border-primary bg-primary/[0.06] text-primary shadow-sm"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <m.icon className="size-4.5" />
                {m.label}
              </button>
            ))}
          </div>

          {method === "upi" && (
            <div className="mt-5">
              <Label htmlFor="pay-upi">UPI ID</Label>
              <Input
                id="pay-upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@bank"
                className="mt-1.5"
              />
            </div>
          )}

          {method === "card" && (
            <div className="mt-5 flex flex-col gap-4">
              <div>
                <Label htmlFor="pay-card">Card number</Label>
                <Input
                  id="pay-card"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 16)
                        .replace(/(\d{4})(?=\d)/g, "$1 "),
                    )
                  }
                  placeholder="4111 1111 1111 1111"
                  inputMode="numeric"
                  className="mt-1.5 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pay-exp">Expiry</Label>
                  <Input
                    id="pay-exp"
                    value={expiry}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                      setExpiry(
                        digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits,
                      );
                    }}
                    placeholder="MM/YY"
                    className="mt-1.5 font-mono"
                  />
                </div>
                <div>
                  <Label htmlFor="pay-cvv">CVV</Label>
                  <Input
                    id="pay-cvv"
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="•••"
                    className="mt-1.5 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {method === "netbanking" && (
            <div className="mt-5">
              <Label>Bank</Label>
              <Select value={bank} onValueChange={setBank}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="Choose your bank" />
                </SelectTrigger>
                <SelectContent>
                  {["State Bank", "HDFC Bank", "ICICI Bank", "Axis Bank", "City Union Bank"].map(
                    (b) => (
                      <SelectItem key={b} value={b}>
                        {b}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={paying}
            className="mt-6 w-full gap-2 bg-gradient-to-r from-primary to-chart-2 shadow-sm"
          >
            {paying ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Processing payment…
              </>
            ) : (
              <>
                <Lock className="size-4" />
                Pay ₹{total.toLocaleString("en-IN")} securely
              </>
            )}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Demo checkout — no real transaction is processed.
          </p>
        </form>
      </div>
    </div>
  );
}
