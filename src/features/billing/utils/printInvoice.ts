import type { DetailedInvoice } from '../types/billingtypes'

import { useAuthStore } from '@/stores/authStore'
import { formatCurrency, formatDate } from '@/lib/formatters'
import {
  BILLING_TYPE_LABELS,
  INVOICE_TYPE_LABELS,
} from '../config/billing'

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function printInvoice(invoice: DetailedInvoice): void {
  const { user, isAuthenticated } = useAuthStore.getState()

  if (!isAuthenticated || !user?.isActive || user.role !== 'super_admin') {
    throw new Error('Owner access required.')
  }

  if (invoice.status !== 'issued') {
    throw new Error('Only issued invoices can be printed.')
  }

  const customer = invoice.customerSnapshot
  const isGstInvoice = invoice.invoiceType === 'gst'

  const rows = invoice.lines
    .map(
      (line, index) => `
        <tr>
          <td class="num">${index + 1}</td>
          <td>
            <div class="job-no">${escapeHtml(line.jobNumber)}</div>
            <div class="job-desc">${escapeHtml(line.description)}</div>
            <div class="job-prod">${escapeHtml(line.productName)}</div>
          </td>
          <td class="num">${escapeHtml(line.quantity)}</td>
          <td class="num">${escapeHtml(formatCurrency(line.baseAmount))}</td>
          <td class="num">${escapeHtml(formatCurrency(line.additionalAmount))}</td>
          <td class="num">${escapeHtml(formatCurrency(line.discountAmount))}</td>
          <td class="num amount-col">${escapeHtml(formatCurrency(line.amount))}</td>
        </tr>
      `,
    )
    .join('')

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
  <style>
    @page {
      size: A4;
      margin: 14mm;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #18211f;
      background: #f3f4f6;
      font-size: 12px;
      line-height: 1.45;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 24px;
      background: #18211f;
      color: #ffffff;
    }

    .toolbar-title {
      font-size: 13px;
      font-weight: 500;
    }

    .toolbar-btn {
      border: 0;
      border-radius: 6px;
      background: #e96532;
      color: #ffffff;
      padding: 7px 14px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
    }

    .page {
      width: 210mm;
      min-height: 297mm;
      margin: 20px auto;
      padding: 16mm;
      background: #ffffff;
      border: 1px solid #e0e5df;
    }

    .doc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      padding-bottom: 14px;
      border-bottom: 1.5px solid #267d68;
    }

    .brand-name {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: #18211f;
    }

    .brand-sub {
      margin-top: 2px;
      font-size: 11px;
      color: #59645f;
    }

    .inv-meta {
      text-align: right;
    }

    .inv-type {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #267d68;
    }

    .inv-number {
      margin-top: 2px;
      font-size: 16px;
      font-weight: 600;
      color: #18211f;
    }

    .inv-date {
      margin-top: 2px;
      font-size: 11px;
      color: #59645f;
    }

    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 16px;
      margin-bottom: 18px;
    }

    .detail-label {
      font-size: 10px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #59645f;
      margin-bottom: 4px;
    }

    .customer-name {
      font-size: 13px;
      font-weight: 600;
      color: #18211f;
    }

    .detail-line {
      font-size: 11.5px;
      color: #45564e;
      margin-top: 2px;
      word-break: break-word;
    }

    .billing-meta {
      text-align: right;
    }

    .billing-meta-row {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      font-size: 11.5px;
      margin-top: 2px;
    }

    .billing-meta-row span:first-child {
      color: #59645f;
    }

    .billing-meta-row span:last-child {
      font-weight: 500;
      color: #18211f;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
    }

    thead {
      display: table-header-group;
    }

    th {
      background: #e4f2ec;
      color: #18211f;
      font-size: 11px;
      font-weight: 500;
      text-align: left;
      padding: 8px 10px;
      border-top: 1px solid #cce3d9;
      border-bottom: 1px solid #cce3d9;
    }

    th.num,
    td.num {
      text-align: right;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    td {
      padding: 9px 10px;
      border-bottom: 1px solid #e0e5df;
      vertical-align: top;
      font-size: 11.5px;
    }

    tr {
      break-inside: avoid;
    }

    .job-no {
      font-weight: 500;
      color: #18211f;
    }

    .job-desc {
      margin-top: 1px;
      color: #45564e;
      word-break: break-word;
    }

    .job-prod {
      margin-top: 1px;
      font-size: 10.5px;
      color: #78837f;
    }

    .amount-col {
      font-weight: 500;
      color: #18211f;
    }

    .bottom-section {
      display: grid;
      grid-template-columns: 1fr 240px;
      gap: 24px;
      margin-top: 18px;
      break-inside: avoid;
    }

    .notes-box h4 {
      font-size: 10.5px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #59645f;
      margin-bottom: 4px;
    }

    .notes-box p {
      font-size: 11px;
      color: #45564e;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .totals {
      width: 100%;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 5px 8px;
      font-size: 11.5px;
      font-variant-numeric: tabular-nums;
    }

    .total-row span:first-child {
      color: #59645f;
    }

    .grand-total {
      margin-top: 4px;
      padding: 8px 10px;
      background: #e4f2ec;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      color: #18211f;
    }

    .grand-total span:first-child {
      color: #18211f;
    }

    .tax-note {
      margin-top: 6px;
      font-size: 10.5px;
      color: #59645f;
      text-align: right;
    }

    .doc-footer {
      margin-top: 28px;
      padding-top: 12px;
      border-top: 1px solid #e0e5df;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      font-size: 10.5px;
      color: #78837f;
      break-inside: avoid;
    }

    .demo-notice {
      margin-top: 8px;
      font-size: 10px;
      color: #78837f;
      text-align: center;
    }

    @media print {
      body {
        background: #ffffff;
      }

      .toolbar {
        display: none;
      }

      .page {
        width: auto;
        min-height: auto;
        margin: 0;
        padding: 0;
        border: 0;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span class="toolbar-title">Invoice ${escapeHtml(invoice.invoiceNumber)}</span>
    <button class="toolbar-btn" onclick="window.print()">Print / Save PDF</button>
  </div>

  <main class="page">
    <header class="doc-header">
      <div>
        <div class="brand-name">Quality Digital Signs</div>
        <div class="brand-sub">Triplicane · Flex, Banner &amp; Large-Format Digital Printing</div>
      </div>
      <div class="inv-meta">
        <div class="inv-type">${escapeHtml(INVOICE_TYPE_LABELS[invoice.invoiceType])}</div>
        <div class="inv-number">${escapeHtml(invoice.invoiceNumber)}</div>
        <div class="inv-date">Issued ${escapeHtml(formatDate(invoice.issuedAt ?? invoice.createdAt))}</div>
      </div>
    </header>

    <section class="details-grid">
      <div>
        <div class="detail-label">Billed To</div>
        <div class="customer-name">${escapeHtml(customer.name)}</div>
        ${customer.phone ? `<div class="detail-line">${escapeHtml(customer.phone)}</div>` : ''}
        ${customer.address ? `<div class="detail-line">${escapeHtml(customer.address)}</div>` : ''}
        ${customer.gstin ? `<div class="detail-line">GSTIN: ${escapeHtml(customer.gstin)}</div>` : ''}
      </div>
      <div class="billing-meta">
        <div class="detail-label">Billing Details</div>
        <div class="billing-meta-row">
          <span>Billing Cycle</span>
          <span>${escapeHtml(BILLING_TYPE_LABELS[invoice.billingType])}</span>
        </div>
        <div class="billing-meta-row">
          <span>Period</span>
          <span>${escapeHtml(formatDate(invoice.periodStart))} – ${escapeHtml(formatDate(invoice.periodEnd))}</span>
        </div>
      </div>
    </section>

    <table>
      <thead>
        <tr>
          <th class="num" style="width: 36px;">No.</th>
          <th>Job Description</th>
          <th class="num">Qty</th>
          <th class="num">Base</th>
          <th class="num">Add-ons</th>
          <th class="num">Discount</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>

    <section class="bottom-section">
      <div class="notes-box">
        ${
          invoice.notes
            ? `<h4>Notes</h4><p>${escapeHtml(invoice.notes)}</p>`
            : ''
        }
      </div>
      <div class="totals">
        <div class="total-row">
          <span>Subtotal</span>
          <span>${escapeHtml(formatCurrency(invoice.subtotal))}</span>
        </div>
        <div class="total-row">
          <span>${isGstInvoice ? `GST (${invoice.taxRate}%)` : 'Tax'}</span>
          <span>${escapeHtml(formatCurrency(isGstInvoice ? invoice.taxAmount : 0))}</span>
        </div>
        <div class="total-row grand-total">
          <span>Total</span>
          <span>${escapeHtml(formatCurrency(invoice.totalAmount))}</span>
        </div>
        <p class="tax-note">
          ${isGstInvoice ? 'GST included as shown above.' : 'This is a non-GST invoice. No GST has been charged.'}
        </p>
      </div>
    </section>

    <footer class="doc-footer">
      <span>Quality Digital Signs · Triplicane</span>
      <span>Thank you for your business.</span>
    </footer>
    <p class="demo-notice">Demonstration invoice — for internal verification only.</p>
  </main>
</body>
</html>`

  const win = window.open('', '_blank')
  if (!win) {
    throw new Error('Unable to open print preview. Please allow pop-ups.')
  }
  win.document.open()
  win.document.write(html)
  win.document.close()
}
