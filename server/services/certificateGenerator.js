const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

async function generateCertificatePDF(certificateData) {
  return new Promise((resolve, reject) => {
    try {
      const { certificateId, recipientName, courseName, issuerName, issueDate } = certificateData;
      
      const outputDir = path.join(__dirname, '..', 'public', 'certificates');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const filename = `${certificateId}.pdf`;
      const filepath = path.join(outputDir, filename);

      const doc = new PDFDocument({
        size: [1200, 800],
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      const stream = fs.createWriteStream(filepath);
      doc.pipe(stream);

      // Background decoration
      doc.rect(0, 0, 1200, 800)
        .fill('#f8f9fa');

      // Border
      doc.lineWidth(5)
        .strokeColor('#2c3e50')
        .rect(30, 30, 1140, 740)
        .stroke();

      // Inner border
      doc.lineWidth(2)
        .strokeColor('#3498db')
        .rect(50, 50, 1100, 700)
        .stroke();

      // Title
      doc.fontSize(48)
        .fillColor('#2c3e50')
        .font('Helvetica-Bold')
        .text('CERTIFICATE OF COMPLETION', 0, 150, {
          align: 'center',
          width: 1200
        });

      // Subtitle
      doc.fontSize(20)
        .fillColor('#7f8c8d')
        .font('Helvetica')
        .text('This is to certify that', 0, 250, {
          align: 'center',
          width: 1200
        });

      // Recipient name
      doc.fontSize(42)
        .fillColor('#2c3e50')
        .font('Helvetica-Bold')
        .text(recipientName, 0, 300, {
          align: 'center',
          width: 1200
        });

      // Course name
      doc.fontSize(24)
        .fillColor('#34495e')
        .font('Helvetica')
        .text(`has successfully completed the course`, 0, 380, {
          align: 'center',
          width: 1200
        });

      doc.fontSize(28)
        .fillColor('#2980b9')
        .font('Helvetica-Bold')
        .text(courseName, 0, 430, {
          align: 'center',
          width: 1200
        });

      // Date
      const formattedDate = new Date(issueDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      doc.fontSize(18)
        .fillColor('#7f8c8d')
        .font('Helvetica')
        .text(`Issued on ${formattedDate}`, 0, 520, {
          align: 'center',
          width: 1200
        });

      // Issuer section
      doc.fontSize(18)
        .fillColor('#2c3e50')
        .font('Helvetica-Bold')
        .text(issuerName, 200, 650, {
          align: 'left',
          width: 300
        });

      doc.fontSize(14)
        .fillColor('#7f8c8d')
        .font('Helvetica')
        .text('Issuer', 200, 680, {
          align: 'left',
          width: 300
        });

      // Certificate ID
      doc.fontSize(12)
        .fillColor('#95a5a6')
        .font('Helvetica')
        .text(`Certificate ID: ${certificateId}`, 0, 750, {
          align: 'center',
          width: 1200
        });

      // Blockchain verification note
      doc.fontSize(10)
        .fillColor('#95a5a6')
        .font('Helvetica-Oblique')
        .text('This certificate is verified on the blockchain', 0, 770, {
          align: 'center',
          width: 1200
        });

      doc.end();

      stream.on('finish', () => {
        resolve(filepath);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateCertificatePDF };

