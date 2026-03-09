const PDFDocument = require('pdfkit');

/**
 * Builds a PDF invoice stream for an order
 * @param {Object} order - The populated Order instance
 * @param {express.Response} res - The writable HTTP response stream
 */
exports.generateInvoicePDF = (order, res) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });

            // Pipe rendering directly to the HTTP response
            doc.pipe(res);

            // Settings
            const generateHr = (y) => {
                doc.strokeColor('#aaaaaa').lineWidth(1).moveTo(50, y).lineTo(550, y).stroke();
            };

            const formatCurrency = (cents) => {
                return "Rs. " + parseFloat(cents).toFixed(2);
            };

            // Document Header
            doc.fillColor('#444444')
                .fontSize(20)
                .text('NC Techvastra.', 50, 57)
                .fontSize(10)
                .text('NC Techvastra', 200, 50, { align: 'right' })
                .text('123 Corporate Blvd', 200, 65, { align: 'right' })
                .text('Mumbai, MH, India', 200, 80, { align: 'right' })
                .moveDown();

            generateHr(110);

            // Customer Details
            const customerInformationTop = 130;
            doc.fontSize(16).text('Tax Invoice', 50, customerInformationTop);

            doc.fontSize(10)
                .text(`Order ID: ${order.human_id}`, 50, customerInformationTop + 30)
                .text(`Order Date: ${new Date(order.created_at).toLocaleDateString()}`, 50, customerInformationTop + 45)
                .text(`Payment: ${order.payment_method}`, 50, customerInformationTop + 60)

                .text(order.shipping_full_name, 300, customerInformationTop + 30)
                .text(order.shipping_line1, 300, customerInformationTop + 45)
                .text(`${order.shipping_city}, ${order.shipping_state} ${order.shipping_pincode}`, 300, customerInformationTop + 60)
                .text(`Mobile: ${order.shipping_mobile}`, 300, customerInformationTop + 75)
                .moveDown();

            generateHr(230);

            // Invoice Table
            const invoiceTableTop = 260;
            doc.font('Helvetica-Bold');

            doc.text('Item', 50, invoiceTableTop)
                .text('Unit Price', 280, invoiceTableTop, { width: 90, align: 'right' })
                .text('Quantity', 370, invoiceTableTop, { width: 90, align: 'right' })
                .text('Line Total', 0, invoiceTableTop, { align: 'right' });

            generateHr(invoiceTableTop + 20);
            doc.font('Helvetica');

            let i = 0;
            for (let item of order.order_items) {
                const position = invoiceTableTop + (i + 1) * 30;
                doc.text(item.name.substring(0, 30), 50, position)
                    .text(formatCurrency(item.selling_price), 280, position, { width: 90, align: 'right' })
                    .text(item.quantity, 370, position, { width: 90, align: 'right' })
                    .text(formatCurrency(item.selling_price * item.quantity), 0, position, { align: 'right' });
                i++;
            }

            const subtotalPosition = invoiceTableTop + (i + 1) * 30;
            generateHr(subtotalPosition);

            doc.font('Helvetica-Bold');
            doc.text('Total', 370, subtotalPosition + 20, { width: 90, align: 'right' })
                .text(formatCurrency(order.total_amount), 0, subtotalPosition + 20, { align: 'right' });

            // Footer
            doc.fontSize(10)
                .font('Helvetica')
                .text('Thank you for shopping with NC Techvastra.', 50, 700, { align: 'center', width: 500 });

            // Finalize PDF
            doc.end();
            resolve();
        } catch (error) {
            reject(error);
        }
    });
};
