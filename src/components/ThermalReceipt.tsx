import { formatRupiahWithPrefix } from "@/lib/format";
import type { ReceiptData } from "@/lib/receipt";

/**
 * Struk thermal 58/80 mm — dipakai untuk pratinjau di modal dan untuk cetak
 * (`.pw-receipt-print` ditampilkan hanya saat @media print di globals.css).
 */
export default function ThermalReceipt({ data }: { data: ReceiptData }) {
  const paidDate = new Date(data.paidAt).toLocaleString("id-ID", {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <div className="pw-receipt" style={{ width: `${data.receiptWidth}mm` }}>
      <div className="text-center">
        <div className="fw-bold pw-receipt-title">{data.businessName}</div>
        {data.businessAddress && (
          <div className="pw-receipt-address">{data.businessAddress}</div>
        )}
      </div>

      <div className="pw-receipt-divider" />
      <div>No.&nbsp;&nbsp;&nbsp;: #{String(data.id).padStart(5, "0")}</div>
      <div>Tanggal : {paidDate}</div>
      <div>Pelanggan : {data.customerName}</div>
      {data.customerIp && <div>IP/ID&nbsp;&nbsp;: {data.customerIp}</div>}
      {data.packageName && <div>Paket&nbsp;&nbsp;: {data.packageName}</div>}
      <div>Periode : {data.billingPeriod}</div>

      <div className="pw-receipt-divider" />
      <div className="pw-receipt-row">
        <span>Tagihan</span>
        <span>{formatRupiahWithPrefix(data.baseAmount)}</span>
      </div>
      {data.taxAmount > 0 && (
        <div className="pw-receipt-row">
          <span>PPN ({data.taxPercent}%)</span>
          <span>{formatRupiahWithPrefix(data.taxAmount)}</span>
        </div>
      )}
      {data.discountAmount > 0 && (
        <div className="pw-receipt-row">
          <span>Diskon</span>
          <span>-{formatRupiahWithPrefix(data.discountAmount)}</span>
        </div>
      )}
      <div className="pw-receipt-divider" />
      <div className="pw-receipt-row fw-bold">
        <span>TOTAL</span>
        <span>{formatRupiahWithPrefix(data.amount)}</span>
      </div>
      <div className="text-center fw-bold pw-receipt-status">LUNAS</div>
      {data.notes && <div className="pw-receipt-notes">Catatan: {data.notes}</div>}

      <div className="pw-receipt-divider" />
      <div className="text-center">{data.receiptFooter}</div>
    </div>
  );
}
