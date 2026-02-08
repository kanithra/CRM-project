// utils/pdfGenerator.js - PDF Generator for Invoices

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Generate GST Invoice PDF
const generateGSTInvoicePDF = (invoice, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(outputPath);

      doc.pipe(stream);

      // Header
      doc.fontSize(20).text('GST INVOICE', { align: 'center' }).moveDown();

      // Invoice details (top right)
      doc.fontSize(10);
      doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 400, 100);
      doc.text(`Invoice No: ${invoice.invoiceNo}`, 400, 115);
      doc.text(`GSTIN: ${invoice.gstin || 'N/A'}`, 400, 130);

      // Our company details (left side)
      doc.fontSize(12).text('From:', 50, 100);
      doc.fontSize(10);
      doc.text(invoice.ourAddress || 'Company Address', 50, 120, { width: 250 });
      doc.text(`Phone: ${invoice.ourPhoneNumber || 'N/A'}`, 50, 160);

      // Client details
      doc.moveDown();
      doc.fontSize(12).text('Bill To:', 50, 200);
      doc.fontSize(10);
      doc.text(invoice.clientName, 50, 220);
      doc.text(invoice.clientAddress, 50, 235, { width: 250 });
      doc.text(`GSTIN: ${invoice.clientGSTIN || 'N/A'}`, 50, 275);

      // Table header
      const tableTop = 320;
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('S.No', 50, tableTop);
      doc.text('Description', 100, tableTop);
      doc.text('Qty', 300, tableTop);
      doc.text('Unit Price', 350, tableTop);
      doc.text('Price', 450, tableTop);

      // Draw line
      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      // Table rows
      doc.font('Helvetica');
      let yPosition = tableTop + 25;

      invoice.items.forEach((item, index) => {
        doc.text(item.sno, 50, yPosition);
        doc.text(item.description, 100, yPosition, { width: 180 });
        doc.text(item.qty, 300, yPosition);
        doc.text(`₹${item.unitPrice.toFixed(2)}`, 350, yPosition);
        doc.text(`₹${item.price.toFixed(2)}`, 450, yPosition);
        yPosition += 25;
      });

      // Draw line
      doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
      yPosition += 10;

      // Totals
      doc.font('Helvetica-Bold');
      doc.text('Subtotal:', 350, yPosition);
      doc.text(`₹${invoice.subtotal.toFixed(2)}`, 450, yPosition);
      yPosition += 20;

      if (invoice.igst > 0) {
        doc.text('IGST:', 350, yPosition);
        doc.text(`₹${invoice.igst.toFixed(2)}`, 450, yPosition);
        yPosition += 20;
      }

      doc.fontSize(12);
      doc.text('Total:', 350, yPosition);
      doc.text(`₹${invoice.total.toFixed(2)}`, 450, yPosition);
      yPosition += 30;

      // Total in words
      doc.font('Helvetica');
      doc.fontSize(10);
      doc.text(`Total in words: ${invoice.totalInWords || ''}`, 50, yPosition, { width: 500 });
      yPosition += 30;

      // Bank details
      doc.fontSize(12).font('Helvetica-Bold').text('Bank Details:', 50, yPosition);
      yPosition += 20;
      doc.fontSize(10).font('Helvetica');
      doc.text(`Bank Name: ${invoice.bankName || 'N/A'}`, 50, yPosition);
      doc.text(`Account No: ${invoice.accountNumber || 'N/A'}`, 50, yPosition + 15);
      doc.text(`IFSC Code: ${invoice.ifscCode || 'N/A'}`, 50, yPosition + 30);
      doc.text(`Branch: ${invoice.branch || 'N/A'}`, 50, yPosition + 45);

      // Footer
      doc.fontSize(8).text('Thank you for your business!', 50, 750, { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        resolve(outputPath);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

// Generate Non-GST Invoice PDF
const generateNonGSTInvoicePDF = (invoice, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(outputPath);

      doc.pipe(stream);

      // Header
      doc.fontSize(20).text('ESTIMATED BILL', { align: 'center' }).moveDown();

      // Invoice details (top right)
      doc.fontSize(10);
      doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 400, 100);
      doc.text(`Invoice No: ${invoice.invoiceNo}`, 400, 115);

      // Our company details
      doc.fontSize(12).text('From:', 50, 100);
      doc.fontSize(10);
      doc.text(invoice.ourAddress || 'Company Address', 50, 120, { width: 250 });
      doc.text(`Phone: ${invoice.ourPhoneNumber || 'N/A'}`, 50, 160);

      // Client details
      doc.fontSize(12).text('Bill To:', 50, 200);
      doc.fontSize(10);
      doc.text(invoice.clientName, 50, 220);
      doc.text(invoice.clientAddress, 50, 235, { width: 250 });

      // Table header
      const tableTop = 300;
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('S.No', 50, tableTop);
      doc.text('Description', 100, tableTop);
      doc.text('Qty', 300, tableTop);
      doc.text('Unit Price', 350, tableTop);
      doc.text('Price', 450, tableTop);

      // Draw line
      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      // Table rows
      doc.font('Helvetica');
      let yPosition = tableTop + 25;

      invoice.items.forEach((item) => {
        doc.text(item.sno, 50, yPosition);
        doc.text(item.description, 100, yPosition, { width: 180 });
        doc.text(item.qty, 300, yPosition);
        doc.text(`₹${item.unitPrice.toFixed(2)}`, 350, yPosition);
        doc.text(`₹${item.price.toFixed(2)}`, 450, yPosition);
        yPosition += 25;
      });

      // Draw line
      doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
      yPosition += 10;

      // Total
      doc.font('Helvetica-Bold');
      doc.fontSize(12);
      doc.text('Total:', 350, yPosition);
      doc.text(`₹${invoice.total.toFixed(2)}`, 450, yPosition);
      yPosition += 30;

      // Total in words
      doc.font('Helvetica');
      doc.fontSize(10);
      doc.text(`Total in words: ${invoice.totalInWords || ''}`, 50, yPosition, { width: 500 });
      yPosition += 30;

      // Bank details
      doc.fontSize(12).font('Helvetica-Bold').text('Bank Details:', 50, yPosition);
      yPosition += 20;
      doc.fontSize(10).font('Helvetica');
      doc.text(`Bank Name: ${invoice.bankName || 'N/A'}`, 50, yPosition);
      doc.text(`Account No: ${invoice.accountNumber || 'N/A'}`, 50, yPosition + 15);
      doc.text(`IFSC Code: ${invoice.ifscCode || 'N/A'}`, 50, yPosition + 30);
      doc.text(`Branch: ${invoice.branch || 'N/A'}`, 50, yPosition + 45);

      // Footer
      doc.fontSize(8).text('Thank you for your business!', 50, 750, { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        resolve(outputPath);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateGSTInvoicePDF,
  generateNonGSTInvoicePDF,
};