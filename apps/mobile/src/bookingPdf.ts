import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { Booking } from '../../../packages/shared/src';

/**
 * Generates a PDF document with the booking QR code + full order details
 * (including pickup shop location) and opens the share/download sheet.
 * `qrDataUrl` is a PNG data URL captured from the on-screen QRCode component
 * (ref.toDataURL); when absent, the booking code is printed large instead.
 */
export async function downloadBookingPdf(
  booking: Booking,
  labels: Record<string, string>,
  qrDataUrl?: string,
): Promise<void> {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const items = booking.items
    .map((i) => `<tr><td>${esc(i.name)}</td><td style="text-align:right">× ${i.quantity}</td></tr>`)
    .join('');
  const qrImg = qrDataUrl
    ? `<img src="${qrDataUrl}" width="220" height="220" alt="QR" />`
    : `<div style="font-size:28px;font-weight:900;letter-spacing:2px">${esc(booking.code)}</div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8" />
<style>
  body{font-family:Helvetica,Arial,sans-serif;background:#F7F8F2;color:#111;padding:36px}
  .logo{font-size:34px;font-weight:900}.logo b{color:#8FC31A;font-style:italic}
  .card{background:#fff;border-radius:24px;padding:28px;margin-top:20px}
  h1{font-size:24px;margin:0 0 4px}.muted{color:#777}
  table{width:100%;border-collapse:collapse;margin:14px 0}td{padding:8px 0;border-bottom:1px dashed #ddd}
  .row{display:flex;gap:28px;align-items:flex-start}.qr{text-align:center}
  .code{font-weight:900;letter-spacing:1px;margin-top:8px}
  .label{color:#777;font-size:12px;text-transform:uppercase;letter-spacing:1px;margin-top:14px}
  .value{font-weight:800;font-size:17px}
  .helmets{background:#EFF7D8;border-radius:14px;padding:14px 18px;font-weight:800;margin-top:20px}
  .shop{background:#111;color:#fff;border-radius:18px;padding:18px;margin-top:16px}
  .shop a{color:#B8E62E}
</style></head><body>
  <div class="logo"><b>B</b>aaydar<span style="color:#8FC31A">.</span></div>
  <div class="card">
    <h1>${esc(labels.confirmed ?? 'Booking confirmed')} !</h1>
    <div class="muted">${esc(labels.orderDetails ?? 'Order details')}</div>
    <table>${items}</table>
    <div class="row">
      <div class="qr">${qrImg}<div class="code">${esc(booking.code)}</div></div>
      <div>
        <div class="label">${esc(labels.customer ?? 'Customer')}</div>
        <div class="value">${esc(booking.customerName)}${booking.phone ? ' · ' + esc(booking.phone) : ''}</div>
        <div class="label">${esc(labels.departure ?? 'Departure')}</div>
        <div class="value">${esc(booking.date)} · ${esc(booking.startTime)}</div>
        <div class="label">${esc(labels.duration ?? 'Duration')}</div>
        <div class="value">${booking.durationHours} h</div>
        <div class="label">${esc(labels.total ?? 'Total')} (${esc(labels.payAtShop ?? 'Pay at the shop')})</div>
        <div class="value">${booking.total} MAD${booking.discountPercent > 0 ? ` (-${booking.discountPercent}%)` : ''}</div>
        <div class="label">${esc(labels.bookingCode ?? 'Booking code')}</div>
        <div class="value">${esc(booking.code)} · ${esc(booking.status)}</div>
      </div>
    </div>
    <div class="helmets">⛑ ${esc(labels.helmets ?? 'Free helmets included')}</div>
    <div class="shop">
      <div style="color:#B8E62E;font-weight:900">📍 ${esc(labels.pickupLocation ?? 'Pickup location')}</div>
      <div style="font-size:19px;font-weight:900;margin-top:6px">${esc(booking.shop.name)}</div>
      <div>${esc(booking.shop.address)}</div>
      <div style="margin-top:8px"><a href="${esc(booking.shop.mapsUrl)}">${esc(labels.openInMaps ?? 'Open in Maps')}: ${esc(booking.shop.mapsUrl)}</a></div>
    </div>
  </div>
</body></html>`;
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Baaydar ${booking.code}`,
      UTI: 'com.adobe.pdf',
    });
  }
}
