import type {
  DetailedInvoice,
} from '../types/billingtypes'

import { useAuthStore } from '@/stores/authStore'

import {
  formatCurrency,
  formatDate,
} from '@/lib/formatters'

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

export function printInvoice(
  invoice: DetailedInvoice,
): void {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user?.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error('Owner access required.')
  }

  if (invoice.status !== 'issued') {
    throw new Error(
      'Only issued invoices can be printed.',
    )
  }

  const customer = invoice.customerSnapshot
  const isGstInvoice = invoice.invoiceType === 'gst'

  const rows = invoice.lines
    .map(
      (line, index) => `
        <tr>
          <td>${index + 1}</td>

          <td>
            <strong>
              ${escapeHtml(line.jobNumber)}
            </strong>

            <div>
              ${escapeHtml(line.description)}
            </div>

            <small>
              ${escapeHtml(line.productName)}
            </small>
          </td>

          <td class="number">
            ${escapeHtml(line.quantity)}
          </td>

          <td class="number">
            ${escapeHtml(
              formatCurrency(line.baseAmount),
            )}
          </td>

          <td class="number">
            ${escapeHtml(
              formatCurrency(line.additionalAmount),
            )}
          </td>

          <td class="number">
            ${escapeHtml(
              formatCurrency(line.discountAmount),
            )}
          </td>

          <td class="number">
            ${escapeHtml(
              formatCurrency(line.amount),
            )}
          </td>
        </tr>
      `,
    )
    .join('')

  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />

        <title>
          ${escapeHtml(invoice.invoiceNumber)}
        </title>

        <style>
          @page {
            size: A4;
            margin: 14mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            color: #18211f;
            background: white;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 12px;
          }

          .invoice {
            max-width: 900px;
            margin: 0 auto;
          }

          .header {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            border-bottom: 4px solid #267d68;
            padding-bottom: 20px;
          }

          .brand-mark {
            display: inline-block;
            margin-bottom: 12px;
            padding: 6px 9px;
            border-radius: 5px;
            background: #267d68;
            color: white;
            font-size: 11px;
            font-weight: bold;
            letter-spacing: 2px;
          }

          .invoice-label {
            color: #b74a20;
            font-size: 12px;
            font-weight: bold;
            letter-spacing: 1.2px;
            text-transform: uppercase;
          }

          h1 {
            font-size: 26px;
            margin: 0 0 8px;
          }

          h2 {
            font-size: 17px;
            margin: 0 0 10px;
          }

          p {
            line-height: 1.6;
            margin: 5px 0;
          }

          .muted {
            color: #59645f;
          }

          .right {
            text-align: right;
          }

          .customer-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin: 25px 0;
          }

          .panel {
            border: 1px solid #d9dfdb;
            border-radius: 8px;
            padding: 15px;
          }

          .panel h2 {
            color: #267d68;
            font-size: 11px;
            letter-spacing: 1px;
            text-transform: uppercase;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }

          th {
            background: #267d68;
            color: white;
            font-size: 10px;
            text-align: left;
            padding: 10px 7px;
          }

          td {
            border-bottom: 1px solid #d9dfdb;
            padding: 12px 7px;
            vertical-align: top;
            overflow-wrap: anywhere;
          }

          thead {
            display: table-header-group;
          }

          tr {
            break-inside: avoid;
          }

          .number {
            text-align: right;
            white-space: nowrap;
          }

          small {
            color: #59645f;
          }

          .totals {
            width: 280px;
            margin: 24px 0 24px auto;
            break-inside: avoid;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            padding: 10px 0;
            border-bottom: 1px solid #d9dfdb;
          }

          .grand-total {
            font-size: 18px;
            font-weight: bold;
            color: #267d68;
            border-bottom: 0;
            padding-top: 14px;
          }

          .tax-note {
            margin-top: 10px;
            color: #59645f;
            font-size: 10px;
            text-align: right;
          }

          .notice {
            margin-top: 25px;
            padding: 12px;
            border: 1px solid #d9dfdb;
            font-size: 10px;
            color: #59645f;
          }

          .footer {
            margin-top: 30px;
            border-top: 1px solid #d9dfdb;
            padding-top: 15px;
            font-size: 11px;
            color: #59645f;
          }

          .print-button {
            margin: 20px 0;
            padding: 10px 18px;
            border: 0;
            border-radius: 5px;
            background: #e96532;
            color: white;
            cursor: pointer;
          }

          @media screen {
            body {
              padding: 30px;
            }
          }

          @media print {
            .print-button {
              display: none;
            }

            body {
              padding: 0;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        </style>
      </head>

      <body>
        <main class="invoice">
          <button
            class="print-button"
            onclick="window.print()"
          >
            Print / Save as PDF
          </button>

          <header class="header">
            <div>
              <span class="brand-mark">PRINTFLOW</span>

              <h1>Quality Digital Signs</h1>

              <p class="muted">
                Triplicane, Chennai
              </p>

              <p class="muted">
                Printing and signage services
              </p>
            </div>

            <div class="right">
              <div class="invoice-label">
                ${escapeHtml(INVOICE_TYPE_LABELS[invoice.invoiceType])}
              </div>

              <h2 style="margin-top: 8px">
                ${escapeHtml(invoice.invoiceNumber)}
              </h2>

              <p class="muted">Original invoice</p>

              <p>
                Issued:
                ${escapeHtml(
                  formatDate(
                    invoice.issuedAt ??
                    invoice.createdAt,
                  ),
                )}
              </p>
            </div>
          </header>

          <section class="customer-grid">
            <div class="panel">
              <h2>Bill to</h2>

              <strong>
                ${escapeHtml(customer.name)}
              </strong>

              <p>
                ${escapeHtml(customer.contactPerson)}
              </p>

              <p>
                ${escapeHtml(customer.address)}
              </p>

              <p>
                Phone: ${escapeHtml(customer.phone)}
              </p>

              ${isGstInvoice ? `<p>GSTIN: ${escapeHtml(customer.gstin || 'Not provided')}</p>` : '<p class="muted">Non-GST billing · GST not charged</p>'}
            </div>

            <div class="panel">
              <h2>Billing details</h2>

              <p>
                ${escapeHtml(
                  BILLING_TYPE_LABELS[
                    invoice.billingType
                  ],
                )}
              </p>

              <p>
                Period:
                ${escapeHtml(
                  formatDate(invoice.periodStart),
                )}
                —
                ${escapeHtml(
                  formatDate(invoice.periodEnd),
                )}
              </p>

              <p>
                Jobs: ${invoice.lines.length}
              </p>

              <p>Currency: INR</p>
            </div>
          </section>

          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Job description</th>
                <th>Qty</th>
                <th>Base</th>
                <th>Add-ons</th>
                <th>Discount</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              ${rows}
            </tbody>
          </table>

          <section class="totals">
            <div class="total-row">
              <span>Subtotal</span>

              <strong>
                ${escapeHtml(
                  formatCurrency(invoice.subtotal),
                )}
              </strong>
            </div>

            <div class="total-row">
              <span>
                ${isGstInvoice ? `GST (${invoice.taxRate}%)` : 'Tax'}
              </span>

              <strong>
                ${escapeHtml(
                  formatCurrency(isGstInvoice ? invoice.taxAmount : 0),
                )}
              </strong>
            </div>

            <div class="total-row grand-total">
              <span>Total</span>

              <span>
                ${escapeHtml(
                  formatCurrency(invoice.totalAmount),
                )}
              </span>
            </div>

            <p class="tax-note">
              ${isGstInvoice ? 'GST included as shown above.' : 'This is a non-GST invoice. No GST has been charged.'}
            </p>
          </section>

          ${
            invoice.notes
              ? `
                <section>
                  <h2>Notes</h2>

                  <p style="white-space: pre-wrap">
                    ${escapeHtml(invoice.notes)}
                  </p>
                </section>
              `
              : ''
          }

          <div class="notice">
            DEMONSTRATION INVOICE — NOT FOR TAX FILING.
            Supplier GSTIN, statutory invoice fields,
            tax classification and invoice format
            are pending client confirmation.
          </div>

          <footer class="footer">
            Quality Digital Signs ·
            Computer-generated demonstration invoice
          </footer>
        </main>
      </body>
    </html>
  `

  const printWindow = window.open(
    '',
    '_blank',
    'width=1000,height=850',
  )

  if (!printWindow) {
    throw new Error(
      'Allow browser pop-ups to print the invoice.',
    )
  }

  printWindow.opener = null

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.focus()
}
