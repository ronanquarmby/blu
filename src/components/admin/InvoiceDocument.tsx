import { formatMoney } from "@/lib/config/store";
import type { CompanyProfile } from "@/lib/invoices/service";

type AddressJson = {
  companyName?: string | null;
  vatNumber?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  line1?: string;
  line2?: string | null;
  unitNumber?: string | null;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
};

type InvoiceDocumentProps = {
  company: CompanyProfile;
  invoice: {
    number: string;
    status: string;
    currency: string;
    subtotalMinor: number;
    taxMinor: number;
    totalMinor: number;
    amountDueMinor: number;
    issuedAt: Date | null;
    dueAt: Date | null;
    paidAt: Date | null;
    sentAt: Date | null;
  };
  order: {
    number: number;
    reference: string;
    email: string;
    phone: string | null;
    shippingMinor: number;
    discountMinor: number;
    shippingMethod: string | null;
    shippingAddress: unknown;
    billingAddress: unknown;
    financialStatus: string;
    discountCode: string | null;
    createdAt: Date;
    customer: {
      firstName: string | null;
      lastName: string | null;
      email: string;
      phone: string | null;
    } | null;
    lines: {
      id: string;
      title: string;
      variantTitle: string | null;
      sku: string | null;
      quantity: number;
      priceMinor: number;
      totalMinor: number;
    }[];
    payments: {
      id: string;
      amountMinor: number;
      method: string;
      note: string | null;
      createdAt: Date;
    }[];
  };
};

function formatAddress(value: unknown) {
  const address = (value ?? {}) as AddressJson;
  const lines = [
    address.unitNumber ? `Unit ${address.unitNumber}` : null,
    address.line1,
    address.line2,
    [address.city, address.province, address.postalCode].filter(Boolean).join(", "),
    address.country === "ZA" ? "South Africa" : address.country,
  ].filter(Boolean);
  return lines;
}

function hasBankingDetails(company: CompanyProfile) {
  const b = company.banking;
  return Boolean(
    b?.bankName ||
      b?.accountName ||
      b?.accountNumber ||
      b?.branchCode ||
      b?.accountType ||
      b?.swiftCode,
  );
}

export function InvoiceDocument({ company, invoice, order }: InvoiceDocumentProps) {
  const billing = (order.billingAddress ?? {}) as AddressJson;
  const customerName =
    [billing.firstName || order.customer?.firstName, billing.lastName || order.customer?.lastName]
      .filter(Boolean)
      .join(" ") || order.email;
  const billTo = formatAddress(order.billingAddress ?? order.shippingAddress);
  const shipTo = formatAddress(order.shippingAddress);
  const issued = invoice.issuedAt ?? order.createdAt;
  const banking = company.banking ?? {};
  const paymentReference = invoice.number;

  return (
    <div
      id="invoice-document"
      className="mx-auto max-w-3xl bg-white text-[#202223] shadow-sm print:max-w-none print:shadow-none"
    >
      <div className="border border-[#e1e3e5] p-8 print:border-0 md:p-10">
        <div className="flex flex-col gap-6 border-b border-[#e1e3e5] pb-6 sm:flex-row sm:justify-between">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/brand/logo-dark.png"
              alt="Blu"
              className="h-10 w-auto object-contain object-left print:h-9"
            />
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-[#6d7175]">
              Tax invoice
            </p>
            {company.legalName &&
              company.legalName !== (company.tradingName || "Blu") && (
                <p className="mt-2 text-sm text-[#6d7175]">{company.legalName}</p>
              )}
            <div className="mt-3 space-y-0.5 text-sm text-[#6d7175]">
              {company.address && (
                <p className="whitespace-pre-line">{company.address}</p>
              )}
              {company.vatNumber && <p>VAT number: {company.vatNumber}</p>}
              {company.email && <p>{company.email}</p>}
              {company.phone && <p>{company.phone}</p>}
              {!company.address && <p>South Africa</p>}
            </div>
          </div>
          <div className="text-sm sm:text-right">
            <p className="text-2xl font-semibold text-[#022534]">{invoice.number}</p>
            <p className="mt-2 text-[#6d7175]">
              Status:{" "}
              <span className="capitalize text-[#202223]">
                {invoice.status.toLowerCase().replaceAll("_", " ")}
              </span>
            </p>
            <p className="text-[#6d7175]">Issued: {issued.toLocaleDateString("en-ZA")}</p>
            {invoice.dueAt && (
              <p className="text-[#6d7175]">Due: {invoice.dueAt.toLocaleDateString("en-ZA")}</p>
            )}
            {invoice.paidAt && (
              <p className="text-[#6d7175]">Paid: {invoice.paidAt.toLocaleDateString("en-ZA")}</p>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6d7175]">
              Bill to
            </p>
            {billing.companyName && (
              <p className="mt-2 font-medium">{billing.companyName}</p>
            )}
            <p className={`font-medium ${billing.companyName ? "mt-0.5" : "mt-2"}`}>
              {customerName}
            </p>
            <p className="text-sm text-[#6d7175]">{order.email}</p>
            {order.phone && <p className="text-sm text-[#6d7175]">{order.phone}</p>}
            {billing.vatNumber && (
              <p className="text-sm text-[#6d7175]">VAT: {billing.vatNumber}</p>
            )}
            <div className="mt-2 space-y-0.5 text-sm text-[#6d7175]">
              {billTo.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6d7175]">
              Ship to
            </p>
            <div className="mt-2 space-y-0.5 text-sm text-[#6d7175]">
              {shipTo.length > 0 ? (
                shipTo.map((line) => <p key={line}>{line}</p>)
              ) : billTo.length > 0 ? (
                <p>Same as billing</p>
              ) : (
                <p>Not captured</p>
              )}
            </div>
            <div className="mt-4 space-y-0.5 text-sm text-[#6d7175]">
              <p>
                Order: <span className="text-[#202223]">#{order.number}</span>
              </p>
              <p>
                Order reference:{" "}
                <span className="text-[#202223]">{order.reference}</span>
              </p>
              {order.shippingMethod && (
                <p>
                  Shipping method:{" "}
                  <span className="text-[#202223]">{order.shippingMethod}</span>
                </p>
              )}
              <p>
                Payment:{" "}
                <span className="capitalize text-[#202223]">
                  {order.financialStatus.toLowerCase().replaceAll("_", " ")}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e1e3e5] text-xs uppercase tracking-wide text-[#6d7175]">
                <th className="pb-2 pr-3 font-medium">Item</th>
                <th className="pb-2 pr-3 font-medium">SKU</th>
                <th className="pb-2 pr-3 text-right font-medium">Qty</th>
                <th className="pb-2 pr-3 text-right font-medium">Unit</th>
                <th className="pb-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e1e3e5]">
              {order.lines.map((line) => (
                <tr key={line.id}>
                  <td className="py-3 pr-3">
                    <p className="font-medium">{line.title}</p>
                    {line.variantTitle && (
                      <p className="text-xs text-[#6d7175]">{line.variantTitle}</p>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-[#6d7175]">{line.sku || "—"}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{line.quantity}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {formatMoney(line.priceMinor)}
                  </td>
                  <td className="py-3 text-right tabular-nums font-medium">
                    {formatMoney(line.totalMinor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-sm">
            <Row label="Subtotal" value={formatMoney(invoice.subtotalMinor)} />
            <Row label="Shipping" value={formatMoney(order.shippingMinor)} />
            {order.discountMinor > 0 && (
              <Row
                label={
                  order.discountCode ? `Discount (${order.discountCode})` : "Discount"
                }
                value={`−${formatMoney(order.discountMinor)}`}
              />
            )}
            {invoice.taxMinor > 0 && (
              <Row label="VAT / Tax" value={formatMoney(invoice.taxMinor)} />
            )}
            <div className="flex justify-between border-t border-[#e1e3e5] pt-3 text-base font-semibold">
              <span>Total (ZAR)</span>
              <span className="tabular-nums">{formatMoney(invoice.totalMinor)}</span>
            </div>
            <div className="flex justify-between text-[#08546C]">
              <span>Amount due</span>
              <span className="tabular-nums font-semibold">
                {formatMoney(invoice.amountDueMinor)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-[#e1e3e5] bg-[#f8fafb] p-4">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6d7175]">
            Payment details
          </p>
          <p className="mt-2 text-sm">
            Payment reference:{" "}
            <span className="font-semibold text-[#022534]">{paymentReference}</span>
          </p>
          <p className="mt-1 text-xs text-[#6d7175]">
            Always use the invoice number as the payment reference.
          </p>
          {hasBankingDetails(company) ? (
            <div className="mt-3 grid gap-1 text-sm text-[#202223] sm:grid-cols-2">
              {banking.bankName && (
                <p>
                  <span className="text-[#6d7175]">Bank: </span>
                  {banking.bankName}
                </p>
              )}
              {banking.accountName && (
                <p>
                  <span className="text-[#6d7175]">Account name: </span>
                  {banking.accountName}
                </p>
              )}
              {banking.accountNumber && (
                <p>
                  <span className="text-[#6d7175]">Account number: </span>
                  {banking.accountNumber}
                </p>
              )}
              {banking.branchCode && (
                <p>
                  <span className="text-[#6d7175]">Branch code: </span>
                  {banking.branchCode}
                </p>
              )}
              {banking.accountType && (
                <p>
                  <span className="text-[#6d7175]">Account type: </span>
                  {banking.accountType}
                </p>
              )}
              {banking.swiftCode && (
                <p>
                  <span className="text-[#6d7175]">SWIFT: </span>
                  {banking.swiftCode}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#6d7175]">
              Banking details will appear here once added in Company &amp; invoices settings.
            </p>
          )}
        </div>

        {order.payments.length > 0 && (
          <div className="mt-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6d7175]">
              Payments recorded
            </p>
            <table className="mt-3 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#e1e3e5] text-xs uppercase tracking-wide text-[#6d7175]">
                  <th className="pb-2 pr-3 font-medium">Date</th>
                  <th className="pb-2 pr-3 font-medium">Method</th>
                  <th className="pb-2 pr-3 font-medium">Note</th>
                  <th className="pb-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e5]">
                {order.payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="py-2 pr-3 text-[#6d7175]">
                      {payment.createdAt.toLocaleDateString("en-ZA")}
                    </td>
                    <td className="py-2 pr-3 capitalize">
                      {payment.method.toLowerCase().replaceAll("_", " ")}
                    </td>
                    <td className="py-2 pr-3 text-[#6d7175]">{payment.note || "—"}</td>
                    <td className="py-2 text-right tabular-nums">
                      {formatMoney(payment.amountMinor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-10 border-t border-[#e1e3e5] pt-4 text-xs leading-relaxed text-[#6d7175]">
          <p>
            Thank you for your purchase. This tax invoice was issued by{" "}
            {company.legalName || company.tradingName || "Blu"} for order #{order.number} (
            {order.reference}). All amounts are in South African Rand (ZAR). Use payment reference{" "}
            <strong className="text-[#202223]">{paymentReference}</strong> for EFT payments.
          </p>
          <p className="mt-2">
            For queries, reply to your order confirmation or contact Blu via the website contact
            form. Returns and warranty terms are published on blu.co.za support pages.
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6">
      <span className="text-[#6d7175]">{label}</span>
      <span className="tabular-nums text-right">{value}</span>
    </div>
  );
}
