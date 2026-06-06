import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export async function generateReceipt(order) {
  const itemRows = order.order_items?.map(item => `
    <tr>
      <td>${item.menu_items?.name || 'Item'}</td>
      <td style="text-align:center">${item.quantity}</td>
      <td style="text-align:right">₱${Number(item.unit_price).toFixed(2)}</td>
      <td style="text-align:right">₱${Number(item.subtotal).toFixed(2)}</td>
    </tr>
  `).join('') || '';

  const date = new Date(order.created_at).toLocaleString('en-PH', {
    dateStyle: 'long', timeStyle: 'short',
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Georgia, serif; background: #fff; color: #1a0f07; padding: 40px; }
        .header { text-align: center; border-bottom: 2px solid #d4a843; padding-bottom: 20px; margin-bottom: 24px; }
        .logo { font-size: 32px; font-weight: bold; color: #1a0f07; letter-spacing: 2px; }
        .logo span { color: #d4a843; }
        .tagline { font-size: 12px; color: #9a7355; letter-spacing: 3px; text-transform: uppercase; margin-top: 6px; }
        .receipt-no { font-size: 11px; color: #9a7355; margin-top: 8px; }
        .section { margin-bottom: 20px; }
        .section-title { font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #d4a843; margin-bottom: 10px; border-bottom: 1px solid #ede0cd; padding-bottom: 6px; }
        .info-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
        .info-label { color: #9a7355; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th { text-align: left; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #9a7355; padding: 8px 0; border-bottom: 1px solid #ede0cd; }
        td { padding: 10px 0; border-bottom: 1px solid #f5efe6; vertical-align: top; }
        .total-row { display: flex; justify-content: space-between; padding: 16px 0; border-top: 2px solid #d4a843; margin-top: 8px; }
        .total-label { font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; }
        .total-amount { font-size: 20px; font-weight: bold; color: #d4a843; }
        .status-badge { display: inline-block; padding: 4px 14px; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; background: #4caf82; color: #fff; border-radius: 20px; }
        .notes-box { background: #f9f4ee; padding: 12px; font-size: 13px; color: #5c3d22; font-style: italic; border-left: 3px solid #d4a843; }
        .footer { text-align: center; margin-top: 32px; padding-top: 20px; border-top: 1px solid #ede0cd; font-size: 11px; color: #9a7355; line-height: 1.8; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Brew<span>Haus</span></div>
        <div class="tagline">Artisan Coffee — Official Receipt</div>
        <div class="receipt-no">Receipt No. #${String(order.id).slice(0, 8).toUpperCase()}</div>
      </div>

      <div class="section">
        <div class="section-title">Order Details</div>
        <div class="info-row"><span class="info-label">Date & Time</span><span>${date}</span></div>
        <div class="info-row"><span class="info-label">Customer</span><span>${order.profiles?.full_name || 'Guest'}</span></div>
        <div class="info-row"><span class="info-label">Status</span><span class="status-badge">${order.status}</span></div>
      </div>

      <div class="section">
        <div class="section-title">Items Ordered</div>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align:center">Qty</th>
              <th style="text-align:right">Price</th>
              <th style="text-align:right">Total</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>
        <div class="total-row">
          <span class="total-label">Total Amount</span>
          <span class="total-amount">₱${Number(order.total_amount).toFixed(2)}</span>
        </div>
      </div>

      ${order.notes ? `
      <div class="section">
        <div class="section-title">Special Instructions</div>
        <div class="notes-box">${order.notes}</div>
      </div>` : ''}

      <div class="footer">
        <p><strong>BrewHaus Artisan Coffee</strong></p>
        <p>Thank you for your order!</p>
        <p>This is an official digital receipt.</p>
        <p style="margin-top:8px; font-size:10px">Generated on ${new Date().toLocaleString('en-PH')}</p>
      </div>
    </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return uri;
}

export async function shareReceipt(order) {
  const uri = await generateReceipt(order);
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Receipt #${String(order.id).slice(0, 8).toUpperCase()}`,
    });
  }
  return uri;
}
