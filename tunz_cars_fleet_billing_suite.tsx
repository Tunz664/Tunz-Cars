import React, { useState, useEffect, useMemo } from 'react';
import {
  Car, Calendar, FileText, CreditCard, Fuel, Printer, Download,
  Lock, Unlock, Phone, Mail, MapPin, TrendingUp, X, Eye, Send,
  Sparkles, Package, Laptop, Upload, Copy, Navigation, ExternalLink,
  Settings, ChevronLeft, ChevronRight, Camera, Edit2, Trash2, Plus, CheckCircle, Receipt, BarChart3
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, query
} from 'firebase/firestore';

const YOUR_FIREBASE_CONFIG_HERE = {
  apiKey: "AIzaSyC0wEzGuwJ7D7Kg6pI8kYuZ4S6zBkX_gdo",
  authDomain: "tunz-cars-png.firebaseapp.com",
  projectId: "tunz-cars-png",
  storageBucket: "tunz-cars-png.firebasestorage.app",
  messagingSenderId: "733661606615",
  appId: "1:733661606615:web:6d8fc8d47d477f565557692"
};

const DEFAULT_TA_LOGO = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='24' fill='%23162238'/><circle cx='60' cy='60' r='48' fill='none' stroke='%239A7B3E' stroke-width='4'/><text x='60' y='72' font-family='Arial,sans-serif' font-weight='900' font-size='44' fill='%23E5C98B' text-anchor='middle'>TA</text></svg>";
const DEFAULT_TC_LOGO = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='24' fill='%23162238'/><circle cx='60' cy='60' r='48' fill='none' stroke='%239E2A2B' stroke-width='5'/><text x='60' y='72' font-family='Arial,sans-serif' font-weight='900' font-size='44' fill='%23FFFFFF' text-anchor='middle'>TC</text></svg>";

let app = null;
let auth = null;
let db = null;
try {
  app = initializeApp(YOUR_FIREBASE_CONFIG_HERE);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.error('Firebase init error:', err);
}

const APP_ID = 'tunz-accessories-group-prod';

const PNG_REGIONS_AND_TOWNS = {
  'New Guinea Islands (NGI)': ['Kavieng', 'Kokopo', 'Rabaul', 'Kimbe', 'Lorengau', 'Buka', 'Arawa', 'Namatanai'],
  'Southern': ['Port Moresby', 'Alotau', 'Popondetta', 'Kerema', 'Daru', 'Kiunga'],
  'Momase': ['Lae', 'Madang', 'Wewak', 'Vanimo', 'Aitape', 'Bulolo', 'Wau', 'Finschhafen'],
  'Highlands': ['Mount Hagen', 'Goroka', 'Mendi', 'Wabag', 'Kundiawa', 'Tari', 'Minj', 'Banz', 'Kainantu']
};

const DEFAULT_SETTINGS = {
  companyName: 'Tunz Accessories',
  tagline: 'Papua New Guinea Commercial Enterprise',
  heroDescription: 'Select a division below to access vehicle hire, chauffeur & parcel delivery services, organic coconut oil products, IT & custom merchandise, or our online payment portal.',
  phoneDisplay: '+675 7962 5068',
  whatsappNumber: '67579625068',
  email: 'tuneabel@gmail.com',
  ipaNumber: '6-136546287',
  tinNumber: '501982530',
  bankName: 'Bank South Pacific (BSP) — Kavieng',
  accountName: 'Barrie Tunz Jr Abel',
  accountNumber: '1001252316',
  adminPin: '2026',
  taLogoUrl: DEFAULT_TA_LOGO,
  tcLogoUrl: DEFAULT_TC_LOGO
};

const INITIAL_FLEET = [
  {
    id: 'TC-VEH-01',
    name: '2013 Subaru XV AWD',
    plate: 'KVG-412',
    category: 'SUV / AWD',
    seats: '5 Seats • Auto • AWD',
    region: 'New Guinea Islands (NGI)',
    town: 'Kavieng',
    dailyRate: 250,
    status: 'Available',
    odometer: 149250,
    nextServiceKm: 152000,
    images: [],
    highlights: 'All-Wheel Drive, High Ground Clearance, Cold A/C — Ideal for Kavieng & Boluminski Highway'
  },
  {
    id: 'TC-VEH-02',
    name: '2012 Nissan Bluebird Sylphy',
    plate: 'KVG-789',
    category: 'Executive Sedan',
    seats: '5 Seats • Auto • 2WD',
    region: 'New Guinea Islands (NGI)',
    town: 'Kavieng',
    dailyRate: 220,
    status: 'Available',
    odometer: 118500,
    nextServiceKm: 120000,
    images: [],
    highlights: 'Fuel-Efficient Executive Sedan, Smooth Ride — Ideal for Kavieng Town & Airport Transfers'
  },
  {
    id: 'TC-VEH-03',
    name: '1996 Isuzu Bighorn Station Wagon',
    plate: 'KVG-195',
    category: '4WD Station Wagon',
    seats: '7 Seats • Auto • 4WD',
    region: 'New Guinea Islands (NGI)',
    town: 'Kavieng',
    dailyRate: 250,
    status: 'Available',
    odometer: 214000,
    nextServiceKm: 218000,
    images: [],
    highlights: 'Heavy-Duty 4x4, 7-Seater Capacity — Built for Rural Outreach & Rough Provincial Roads'
  }
];

const INITIAL_CAR_SERVICES = [
  {
    id: 'TC-SRV-01',
    title: 'Vehicle Hire (Self-Drive)',
    pricingMode: 'per_day',
    rate: 0,
    badge: 'Daily Rate',
    description: 'Daily self-drive rental across town & highway (Vehicle daily rate applies)',
    requiresLicense: true,
    active: true
  },
  {
    id: 'TC-SRV-02',
    title: 'Chauffeur Service',
    pricingMode: 'per_day',
    rate: 50,
    badge: 'Driver Included',
    description: 'Dedicated professional PNG driver (+K50/day chauffeur allowance)',
    requiresLicense: false,
    active: true
  },
  {
    id: 'TC-SRV-03',
    title: 'Parcel Pick up & Delivery',
    pricingMode: 'flat_trip',
    rate: 65,
    badge: 'Point-to-Point',
    description: 'Same-day courier & cargo drop-off across town & nearby centres',
    requiresLicense: false,
    active: true
  }
];

const INITIAL_CATALOG = [
  {
    id: 'TA-ORG-01',
    division: 'Tunz Organics',
    itemType: 'Product',
    name: 'Cold-Process Virgin Coconut Oil Soap (110g)',
    unit: 'Per Bar / 24-Bar Eco-Resort Box',
    unitPrice: 15,
    salePrice: 0,
    onSale: false,
    stock: 180,
    status: 'In Stock',
    images: [],
    description: 'Handcrafted cold-process organic coconut oil soap formulated for eco-resorts, lodges, and retail.'
  },
  {
    id: 'TA-ORG-02',
    division: 'Tunz Organics',
    itemType: 'Product',
    name: 'Eco-Resort Hospitality Amenity Pack (50 Bars)',
    unit: 'Wholesale Carton',
    unitPrice: 650,
    salePrice: 0,
    onSale: false,
    stock: 25,
    status: 'In Stock',
    images: [],
    description: 'Custom-stamped organic coconut oil guest bars tailored for boutique resorts in New Ireland & PNG.'
  },
  {
    id: 'TA-TECH-01',
    division: 'Tech & Merch',
    itemType: 'Product',
    name: 'Enterprise Refurbished Laptop Package (Dell Latitude / HP)',
    unit: 'Per Unit (Configured)',
    unitPrice: 2450,
    salePrice: 0,
    onSale: false,
    stock: 8,
    status: 'In Stock',
    images: [],
    description: 'Business-grade Core i5/i7 laptops pre-configured with Office & institutional software for schools & offices.'
  },
  {
    id: 'TA-TECH-02',
    division: 'Tech & Merch',
    itemType: 'Product',
    name: 'Custom Branded Corporate Polo & Event Apparel',
    unit: 'Minimum 20 Units (Per Shirt)',
    unitPrice: 65,
    salePrice: 0,
    onSale: false,
    stock: 250,
    status: 'Made to Order',
    images: [],
    description: 'Custom embroidered and sublimated uniforms, event shirts, and promotional merchandise across PNG.'
  },
  {
    id: 'TA-TECH-03',
    division: 'Tech & Merch',
    itemType: 'Service',
    name: 'Custom Graphic Design, Branding & IT Setup Service',
    unit: 'Per Project / Package',
    unitPrice: 350,
    salePrice: 0,
    onSale: false,
    stock: 99,
    status: 'Available',
    images: [],
    description: 'Logo creation, institutional banner/poster design, Canvas/LMS setup, and laptop diagnostics.'
  }
];

const INITIAL_DOCS = [
  {
    id: 'TA-QT-2026-001',
    division: 'Tunz Cars',
    type: 'Quotation',
    status: 'Sent',
    date: '2026-11-19',
    clientName: 'Kavieng General Hospital',
    clientContact: '+675 984 2040',
    itemSummary: '2013 Subaru XV AWD (KVG-412)',
    startDate: '2026-11-23',
    endDate: '2026-11-27',
    qty: 5,
    unitLabel: 'Days',
    unitRate: 250,
    totalAmount: 1250,
    paidAmount: 0,
    notes: 'Official clinical outreach & hospital logistics transport (10% GST Inclusive)'
  }
];

const calcDaysInclusive = (startStr, endStr) => {
  if (!startStr || !endStr) return 1;
  const s = new Date(startStr + 'T00:00:00');
  const e = new Date(endStr + 'T00:00:00');
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return 1;
  const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 1;
};

const formatPGK = (val) => `K ${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const numberToWordsPGK = (amount) => {
  const num = Math.floor(Number(amount || 0));
  const toea = Math.round((Number(amount || 0) - num) * 100);
  if (num === 0) return `Zero Kina and ${toea} Toea Only`;
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const convertLessThanThousand = (n) => {
    if (n === 0) return '';
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + convertLessThanThousand(n % 100) : '');
  };
  let words = '';
  if (num >= 1000) words += convertLessThanThousand(Math.floor(num / 1000)) + ' Thousand ';
  words += convertLessThanThousand(num % 1000);
  return `${words.trim()} Kina${toea > 0 ? ` and ${toea} Toea` : ''} Only`;
};

const rasterizeLogoForPdf = (logoSrc) => new Promise((resolve) => {
  if (!logoSrc) {
    resolve(null);
    return;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const size = 240;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);
      const ratio = Math.min(size / (img.width || size), size / (img.height || size));
      const drawW = (img.width || size) * ratio;
      const drawH = (img.height || size) * ratio;
      const offsetX = (size - drawW) / 2;
      const offsetY = (size - drawH) / 2;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      resolve(canvas.toDataURL('image/png'));
    } catch (e) {
      resolve(null);
    }
  };
  img.onerror = () => resolve(null);
  img.src = logoSrc;
});

const getDocLineItems = (docItem) => {
  const isCars = docItem.division === 'Tunz Cars';
  const isTrip = docItem.unitLabel === 'Trip';
  const qtyVal = Math.max(1, Number(docItem.qty || 1));
  const unitLabel = docItem.unitLabel || (isCars ? (isTrip ? 'Trip' : (qtyVal === 1 ? 'Day' : 'Days')) : 'Units');
  const rateVal = Number(docItem.unitRate || 0);
  const mainLine = {
    id: 'main',
    name: docItem.itemSummary || 'Primary Item / Service',
    qty: qtyVal,
    unitLabel,
    unitRate: rateVal,
    lineTotal: qtyVal * rateVal,
    isMain: true
  };
  const extras = (Array.isArray(docItem.extraItems) ? docItem.extraItems : [])
    .filter(x => String(x?.name || '').trim() || Number(x?.qty || 0) > 0 || Number(x?.unitRate || 0) > 0)
    .map((x, idx) => {
      const eQty = Math.max(1, Number(x.qty || 1));
      const eRate = Number(x.unitRate || 0);
      return {
        id: x.id || `extra-${idx}`,
        name: String(x.name || 'Additional Item'),
        qty: eQty,
        unitLabel: x.unitLabel || 'Units',
        unitRate: eRate,
        lineTotal: eQty * eRate,
        isMain: false
      };
    });
  return [mainLine, ...extras];
};

const getDocGrandTotal = (docItem) => {
  const lines = getDocLineItems(docItem);
  if (lines.length > 1) {
    return lines.reduce((sum, l) => sum + Number(l.lineTotal || 0), 0);
  }
  const explicitTotal = Number(docItem.totalAmount);
  if (!isNaN(explicitTotal) && explicitTotal > 0) return explicitTotal;
  return lines.reduce((sum, l) => sum + Number(l.lineTotal || 0), 0);
};

const generateAndSaveQuotePdf = async (docItem, settings) => {
  const safeFileName = `${docItem.id}_${String(docItem.clientName || 'Client').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
  try {
    const { jsPDF } = await import('https://esm.sh/jspdf@2.5.2');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const isCars = docItem.division === 'Tunz Cars';
    const qtyVal = Math.max(1, Number(docItem.qty || 1));
    const unitLabel = docItem.unitLabel || (isCars ? (qtyVal === 1 ? 'Day' : 'Days') : 'Units');
    const allLines = getDocLineItems(docItem);
    const totalAmt = getDocGrandTotal(docItem);
    const exclGst = totalAmt / 1.1;
    const gstAmt = totalAmt - exclGst;

    // Resolve and rasterize the active company/subsidiary logo (Tunz Cars or Tunz Accessories)
    const rawLogoUrl = isCars
      ? (settings.tcLogoUrl || DEFAULT_TC_LOGO)
      : (settings.taLogoUrl || DEFAULT_TA_LOGO);
    const logoPngDataUrl = await rasterizeLogoForPdf(rawLogoUrl);

    // Corporate A4 Letterhead (matching A4 Preview design with Company Logo)
    let textLeftX = 15;
    if (logoPngDataUrl) {
      pdf.addImage(logoPngDataUrl, 'PNG', 15, 12, 22, 22);
      textLeftX = 41;
    }

    pdf.setTextColor(22, 34, 56); // #162238
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(17);
    pdf.text(isCars ? 'TUNZ CARS' : (settings.companyName || 'TUNZ ACCESSORIES').toUpperCase(), textLeftX, 18);

    pdf.setFontSize(8.5);
    pdf.setTextColor(154, 123, 62); // #9A7B3E
    pdf.text(isCars ? `A Subsidiary of ${settings.companyName}` : `Operating Division: ${docItem.division}`, textLeftX, 23);

    pdf.setTextColor(71, 85, 105);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text(`Phone / WhatsApp: ${settings.phoneDisplay} • Email: ${settings.email}`, textLeftX, 28);
    pdf.text(`IPA Reg #: ${settings.ipaNumber} • IRC TIN: ${settings.tinNumber}`, textLeftX, 32.5);

    // Document Title & Reference (Right)
    pdf.setTextColor(22, 34, 56);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(15);
    pdf.text((docItem.type || 'QUOTATION').toUpperCase(), 195, 18, { align: 'right' });

    pdf.setFontSize(9.5);
    pdf.setTextColor(158, 42, 43); // #9E2A2B
    pdf.text(docItem.id, 195, 23.5, { align: 'right' });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(71, 85, 105);
    pdf.text(`Date: ${docItem.date}`, 195, 28.5, { align: 'right' });

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(4, 120, 87);
    pdf.text(`Status: ${docItem.status}`, 195, 33, { align: 'right' });

    // Signature Crimson Divider Line
    pdf.setDrawColor(158, 42, 43);
    pdf.setLineWidth(0.8);
    pdf.line(15, 38, 195, 38);

    // Client Details Box
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(15, 44, 180, 28, 2, 2, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(154, 123, 62);
    pdf.text('CLIENT / ORGANIZATION:', 20, 50.5);

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(10.5);
    pdf.text(String(docItem.clientName || ''), 20, 56.5);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(71, 85, 105);
    const contactLine = [
      docItem.clientContact ? `Contact: ${docItem.clientContact}` : '',
      docItem.clientEmail ? `Email: ${docItem.clientEmail}` : ''
    ].filter(Boolean).join('  •  ') || 'Contact: N/A';
    pdf.text(contactLine, 20, 62.5);

    if (isCars && docItem.startDate) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(154, 123, 62);
      pdf.text('HIRE / SERVICE PERIOD:', 190, 50.5, { align: 'right' });
      pdf.setTextColor(22, 34, 56);
      pdf.setFontSize(9.5);
      pdf.text(`${docItem.startDate} to ${docItem.endDate || docItem.startDate}`, 190, 56.5, { align: 'right' });
      pdf.setTextColor(158, 42, 43);
      pdf.text(`Duration: ${qtyVal} ${unitLabel}`, 190, 62.5, { align: 'right' });
    }

    // Table Header
    let y = 80;
    pdf.setFillColor(22, 34, 56);
    pdf.rect(15, y, 180, 9, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('Description', 18, y + 6);
    pdf.text('Qty / Days', 122, y + 6, { align: 'center' });
    pdf.text('Unit Rate (PGK)', 158, y + 6, { align: 'right' });
    pdf.text('Total (PGK)', 192, y + 6, { align: 'right' });

    // Table Rows (Main Item + Any Extra Items)
    y += 14;
    allLines.forEach((lineItem, index) => {
      pdf.setTextColor(15, 23, 42);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      const titleLines = pdf.splitTextToSize(String(lineItem.name || ''), 90);
      pdf.text(titleLines, 18, y);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.text(`${lineItem.qty} ${lineItem.unitLabel}`, 122, y, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.5);
      pdf.text(formatPGK(lineItem.unitRate), 158, y, { align: 'right' });
      pdf.setFont('helvetica', 'bold');
      pdf.text(formatPGK(lineItem.lineTotal), 192, y, { align: 'right' });

      y += titleLines.length * 4.8 + 2.5;
      if (index === 0 && isCars && docItem.startDate) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8);
        pdf.setTextColor(51, 65, 85);
        pdf.text(`Schedule: ${docItem.startDate} to ${docItem.endDate || docItem.startDate} (${qtyVal} ${unitLabel})`, 18, y);
        y += 4.5;
      }
      if (index === 0 && docItem.notes) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(100, 116, 139);
        const noteLines = pdf.splitTextToSize(String(docItem.notes), 92);
        pdf.text(noteLines, 18, y);
        y += noteLines.length * 4.2 + 2.5;
      }
      if (index < allLines.length - 1) {
        pdf.setDrawColor(241, 245, 249);
        pdf.line(18, y - 1, 192, y - 1);
        y += 3;
      }
    });

    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(15, 44, 180, 28, 2, 2, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(154, 123, 62);
    pdf.text('CLIENT / ORGANIZATION:', 20, 50.5);

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(10.5);
    pdf.text(String(docItem.clientName || ''), 20, 56.5);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(71, 85, 105);
    const contactLine = [
      docItem.clientContact ? `Contact: ${docItem.clientContact}` : '',
      docItem.clientEmail ? `Email: ${docItem.clientEmail}` : ''
    ].filter(Boolean).join('  •  ') || 'Contact: N/A';
    pdf.text(contactLine, 20, 62.5);

    if (isCars && docItem.startDate) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(154, 123, 62);
      pdf.text('HIRE / SERVICE PERIOD:', 190, 50.5, { align: 'right' });
      pdf.setTextColor(22, 34, 56);
      pdf.setFontSize(9.5);
      pdf.text(`${docItem.startDate} to ${docItem.endDate || docItem.startDate}`, 190, 56.5, { align: 'right' });
      pdf.setTextColor(158, 42, 43);
      pdf.text(`Duration: ${qtyVal} ${unitLabel}`, 190, 62.5, { align: 'right' });
    }

    // Table Header
    let y = 80;
    pdf.setFillColor(22, 34, 56);
    pdf.rect(15, y, 180, 9, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('Description', 18, y + 6);
    pdf.text(`Duration / Qty (${unitLabel})`, 122, y + 6, { align: 'center' });
    pdf.text(`Rate per ${qtyVal === 1 && unitLabel === 'Days' ? 'Day' : unitLabel.replace(/s$/, '')} (PGK)`, 158, y + 6, { align: 'right' });
    pdf.text('Total (PGK)', 192, y + 6, { align: 'right' });

    // Table Row
    y += 14;
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    const titleLines = pdf.splitTextToSize(String(docItem.itemSummary || ''), 90);
    pdf.text(titleLines, 18, y);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text(`${qtyVal} ${unitLabel}`, 122, y, { align: 'center' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.text(formatPGK(docItem.unitRate), 158, y, { align: 'right' });
    pdf.setFont('helvetica', 'bold');
    pdf.text(formatPGK(totalAmt), 192, y, { align: 'right' });

    y += titleLines.length * 5 + 1.5;
    if (isCars && docItem.startDate) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(51, 65, 85);
      pdf.text(`Schedule: ${docItem.startDate} to ${docItem.endDate || docItem.startDate} (${qtyVal} ${unitLabel})`, 18, y);
      y += 4.5;
    }
    if (docItem.notes) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      const noteLines = pdf.splitTextToSize(String(docItem.notes), 92);
      pdf.text(noteLines, 18, y);
      y += noteLines.length * 4.5 + 3;
    }

    pdf.setDrawColor(226, 232, 240);
    pdf.line(15, y + 2, 195, y + 2);
    y += 10;

    // Official Banking Details Box (Left)
    pdf.setFillColor(248, 250, 252);
    pdf.rect(15, y, 108, 30, 'F');
    pdf.setFillColor(158, 42, 43);
    pdf.rect(15, y, 1.8, 30, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(158, 42, 43);
    pdf.text('OFFICIAL BANKING DETAILS', 20, y + 6);
    pdf.setTextColor(30, 41, 59);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text(`Account Name: ${settings.accountName}`, 20, y + 11.5);
    pdf.text(`Bank & Acc #: ${settings.bankName} — ${settings.accountNumber}`, 20, y + 16.5);
    if (docItem.type === 'Official Receipt') {
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Amount in Words: ${numberToWordsPGK(totalAmt)}`, 20, y + 22.5, { maxWidth: 98 });
    } else {
      pdf.text(`Validity: 14 Days from Issue Date (${docItem.date})`, 20, y + 22.5);
    }

    // Right Totals Breakdown
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Subtotal (Excl. GST):', 130, y + 6);
    pdf.setTextColor(15, 23, 42);
    pdf.text(formatPGK(exclGst), 193, y + 6, { align: 'right' });

    pdf.setTextColor(100, 116, 139);
    pdf.text('PNG GST (10%):', 130, y + 12.5);
    pdf.setTextColor(15, 23, 42);
    pdf.text(formatPGK(gstAmt), 193, y + 12.5, { align: 'right' });

    pdf.setFillColor(22, 34, 56);
    pdf.roundedRect(128, y + 17, 67, 10.5, 1.5, 1.5, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.text('TOTAL (PGK):', 132, y + 23.8);
    pdf.text(formatPGK(totalAmt), 192, y + 23.8, { align: 'right' });

    // Footer
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `Thank you for doing business with ${settings.companyName || 'Tunz Accessories'} (PNG).`,
      105,
      282,
      { align: 'center' }
    );

    pdf.save(safeFileName);
    return safeFileName;
  } catch (err) {
    console.error('PDF generation fallback:', err);
    return null;
  }
};

const compressImageFile = (file, maxW = 720, quality = 0.72) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const isPng = file.type === 'image/png' && maxW <= 450;
      resolve(isPng ? canvas.toDataURL('image/png', 0.85) : canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = ev.target.result;
  };
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

const toDigitsPhone = (raw) => String(raw || '').replace(/[^0-9]/g, '');

// Compute Sunday-to-Saturday week window for a given ISO date string (YYYY-MM-DD)
const getWeekWindow = (dateStr) => {
  const base = new Date((dateStr || new Date().toISOString().slice(0, 10)) + 'T00:00:00');
  if (isNaN(base.getTime())) return { start: '', end: '', label: '' };
  const day = base.getDay(); // 0 = Sun
  const start = new Date(base);
  start.setDate(base.getDate() - day);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d) => d.toISOString().slice(0, 10);
  return { start: fmt(start), end: fmt(end), label: `${fmt(start)} to ${fmt(end)}` };
};

function ItemPhotoGallery({ images = [], alt = 'Photo', badge = null, onOpenLightbox = null }) {
  const validImages = Array.isArray(images) ? images.filter(Boolean) : [];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (idx >= validImages.length) setIdx(0);
  }, [validImages.length, idx]);

  if (validImages.length === 0) return null;

  return (
    <div className="relative w-full h-48 bg-slate-100 rounded-xl overflow-hidden mb-3.5 border border-slate-200 group">
      <img
        src={validImages[idx]}
        alt={`${alt} (${idx + 1} of ${validImages.length})`}
        onClick={(e) => {
          if (onOpenLightbox) {
            e.stopPropagation();
            onOpenLightbox({ images: validImages, title: alt, startIndex: idx });
          }
        }}
        className="w-full h-full object-cover transition duration-300 group-hover:scale-105 cursor-zoom-in"
      />
      {badge && (
        <span className="absolute top-2.5 left-2.5 bg-[#9E2A2B] text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md shadow">
          {badge}
        </span>
      )}
      <span className="absolute top-2.5 right-2.5 bg-black/65 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
        <Camera className="w-3 h-3" /> {idx + 1} / {validImages.length}
      </span>
      {validImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIdx((idx - 1 + validImages.length) % validImages.length); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIdx((idx + 1) % validImages.length); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
}

function TunzAccessoriesSuite() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('public');
  const [publicTab, setPublicTab] = useState('cars');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [settingsSavedBanner, setSettingsSavedBanner] = useState(false);
  const [receiptBanner, setReceiptBanner] = useState(null);
  const [approveModal, setApproveModal] = useState({ open: false, inquiry: null });
  const [approvedQuoteBanner, setApprovedQuoteBanner] = useState(null);

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [vehicles, setVehicles] = useState(INITIAL_FLEET);
  const [carServices, setCarServices] = useState(INITIAL_CAR_SERVICES);
  const [catalog, setCatalog] = useState(INITIAL_CATALOG);
  const [inquiries, setInquiries] = useState([]);
  const [documents, setDocuments] = useState(INITIAL_DOCS);
  const [payments, setPayments] = useState([]);
  const [paymentSubmissions, setPaymentSubmissions] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // Financial & Tax Portal Controls
  const [reportSubTab, setReportSubTab] = useState('weekly'); // 'weekly' | 'balance_sheet' | 'tax_return'
  const [reportWeekDate, setReportWeekDate] = useState(new Date().toISOString().slice(0, 10));
  const [reportMonth, setReportMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [reportTaxYear, setReportTaxYear] = useState(new Date().toISOString().slice(0, 4)); // YYYY

  const [receiptLookupInput, setReceiptLookupInput] = useState('');

  const [adminTab, setAdminTab] = useState('overview');
  const [vehModal, setVehModal] = useState({ open: false, data: null });
  const [srvModal, setSrvModal] = useState({ open: false, data: null });
  const [catModal, setCatModal] = useState({ open: false, data: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [docModal, setDocModal] = useState({ open: false, data: null });
  const [previewDoc, setPreviewDoc] = useState(null);
  const [payModal, setPayModal] = useState(false);
  const [expModal, setExpModal] = useState(false);
  const [proofViewer, setProofViewer] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  const [filterRegion, setFilterRegion] = useState('All');
  const [filterTown, setFilterTown] = useState('All');
  const [gpsStatus, setGpsStatus] = useState('');

  const [carForm, setCarForm] = useState({
    vehicleId: 'TC-VEH-01',
    serviceId: 'TC-SRV-01',
    clientName: '',
    organization: '',
    phone: '',
    email: '',
    licenseNo: '',
    startDate: '2026-11-21',
    endDate: '2026-11-23',
    pickupAddress: 'Kavieng Airport (KVG), New Ireland Province',
    dropoffAddress: 'Kavieng Town Center',
    googleMapsLink: '',
    serviceNotes: ''
  });

  const [orderForm, setOrderForm] = useState({
    itemId: 'TA-ORG-01',
    quantity: 10,
    clientName: '',
    organization: '',
    phone: '',
    email: '',
    deliveryLocation: 'Port Moresby / Kavieng',
    notes: ''
  });

  const [clientPayForm, setClientPayForm] = useState({
    division: 'Tunz Cars',
    bookingOrDocRef: '',
    payerName: '',
    phone: '',
    amountPaid: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    method: 'BSP Mobile / Internet Banking',
    bankReference: '',
    receiptImage: '',
    receiptFileName: ''
  });
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  useEffect(() => {
    if (!auth) return;
    signInAnonymously(auth).catch((err) => console.error('Auth error:', err));
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const base = ['artifacts', APP_ID, 'public', 'data'];
    const safeMap = (s) => s.docs.map(d => ({ id: d.id, ...(d.data() || {}) }));

    const u0 = onSnapshot(doc(db, ...base, 'config', 'site_settings'), (snap) => {
      if (snap.exists() && snap.data()) setSettings(prev => ({ ...prev, ...snap.data() }));
    }, () => {});
    const u1 = onSnapshot(query(collection(db, ...base, 'vehicles')), (s) => {
      if (!s.empty) setVehicles(safeMap(s));
    }, () => {});
    const u1b = onSnapshot(query(collection(db, ...base, 'car_services')), (s) => {
      if (!s.empty) setCarServices(safeMap(s));
    }, () => {});
    const u2 = onSnapshot(query(collection(db, ...base, 'catalog')), (s) => {
      if (!s.empty) setCatalog(safeMap(s));
    }, () => {});
    const u3 = onSnapshot(query(collection(db, ...base, 'inquiries')), (s) => {
      setInquiries(safeMap(s));
    }, () => {});
    const u4 = onSnapshot(query(collection(db, ...base, 'documents')), (s) => {
      if (!s.empty) setDocuments(safeMap(s));
    }, () => {});
    const u5 = onSnapshot(query(collection(db, ...base, 'payments')), (s) => {
      setPayments(safeMap(s));
    }, () => {});
    const u6 = onSnapshot(query(collection(db, ...base, 'expenses')), (s) => {
      setExpenses(safeMap(s));
    }, () => {});
    const u7 = onSnapshot(query(collection(db, ...base, 'payment_submissions')), (s) => {
      setPaymentSubmissions(safeMap(s));
    }, () => {});

    return () => { u0(); u1(); u1b(); u2(); u3(); u4(); u5(); u6(); u7(); };
  }, [user]);

  const saveCloud = async (col, id, payload) => {
    if (!user || !db) return;
    try {
      await setDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', col, id), payload, { merge: true });
    } catch (e) { console.error(e); }
  };

  const deleteCloud = async (col, id) => {
    if (!user || !db) return;
    try {
      await deleteDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', col, id));
    } catch (e) { console.error(e); }
  };

  const buildCustomerShareText = (docItem) => {
    const lines = getDocLineItems(docItem);
    const grandTotal = getDocGrandTotal(docItem);
    const qtyVal = Number(docItem.qty || 1);
    const label = docItem.unitLabel || (docItem.division === 'Tunz Cars' ? (qtyVal === 1 ? 'Day' : 'Days') : 'Units');
    const periodLine = (docItem.division === 'Tunz Cars' && docItem.startDate && docItem.endDate)
      ? `Period: ${docItem.startDate} to ${docItem.endDate} (${qtyVal} ${label})`
      : `Quantity: ${qtyVal} ${label} @ ${formatPGK(docItem.unitRate)}`;
    const extrasText = lines.length > 1
      ? `Additional Items:
${lines.slice(1).map(x => `• ${x.name} (${x.qty} ${x.unitLabel} @ ${formatPGK(x.unitRate)}) = ${formatPGK(x.lineTotal)}`).join('
')}`
      : '';
    const isQuote = docItem.type === 'Quotation';
    return [
      `*${settings.companyName} — ${docItem.type || 'Official Document'}*`,
      `Ref #: ${docItem.id}`,
      `Division: ${docItem.division}`,
      `Client: ${docItem.clientName}`,
      `Item / Service: ${docItem.itemSummary}`,
      periodLine,
      extrasText,
      `Total Amount (PGK): ${formatPGK(grandTotal)} (10% GST Incl.)`,
      !isQuote ? `Payment Ref: ${docItem.paymentRef || 'Verified'}` : `Validity: 14 Days from ${docItem.date}`,
      `Date: ${docItem.date}`,
      `Bank Acc: ${settings.bankName} (${settings.accountNumber})`,
      `TIN: ${settings.tinNumber} • IPA: ${settings.ipaNumber}`,
      isQuote ? `\nPlease find your official PDF Quotation (${docItem.id}.pdf) attached.` : ''
    ].filter(Boolean).join('\n');
  };

  const activeCarServices = useMemo(() => carServices.filter(s => s.active !== false), [carServices]);
  const selectedCarService = useMemo(
    () => activeCarServices.find(s => s.id === carForm.serviceId) || activeCarServices[0] || INITIAL_CAR_SERVICES[0],
    [activeCarServices, carForm.serviceId]
  );

  const publicVehicles = useMemo(() => {
    return vehicles.filter(v => {
      if (v.status === 'Inactive') return false;
      const vRegion = v.region || 'New Guinea Islands (NGI)';
      const vTown = v.town || 'Kavieng';
      if (filterRegion !== 'All' && vRegion !== filterRegion) return false;
      if (filterTown !== 'All' && vTown !== filterTown) return false;
      return true;
    });
  }, [vehicles, filterRegion, filterTown]);

  const selectedVehicle = useMemo(
    () => publicVehicles.find(v => v.id === carForm.vehicleId) || publicVehicles[0],
    [publicVehicles, carForm.vehicleId]
  );

  useEffect(() => {
    if (selectedVehicle?.town) {
      setCarForm(prev => ({
        ...prev,
        pickupAddress: `${selectedVehicle.town} Airport / Town Center, ${selectedVehicle.region || 'PNG'}`
      }));
    }
  }, [selectedVehicle?.id]);

  const isFlatTripService = selectedCarService?.pricingMode === 'flat_trip';
  const rentalDays = isFlatTripService ? 1 : calcDaysInclusive(carForm.startDate, carForm.endDate);
  const serviceExtraCost = isFlatTripService
    ? Number(selectedCarService?.rate || 65)
    : Number(selectedCarService?.rate || 0) * rentalDays;
  const baseCarCost = isFlatTripService ? 0 : (selectedVehicle?.dailyRate || 250) * rentalDays;
  const rentalTotal = baseCarCost + serviceExtraCost;

  const mapQueryLocation = useMemo(() => {
    const q = carForm.pickupAddress?.trim() || `${selectedVehicle?.town || 'Kavieng'}, Papua New Guinea`;
    return encodeURIComponent(q.includes('Papua New Guinea') ? q : `${q}, Papua New Guinea`);
  }, [carForm.pickupAddress, selectedVehicle]);

  const googleMapsDirectionsUrl = useMemo(() => {
    const orig = encodeURIComponent(carForm.pickupAddress || `${selectedVehicle?.town || 'Kavieng'}, PNG`);
    const dest = encodeURIComponent(carForm.dropoffAddress || '');
    return dest
      ? `https://www.google.com/maps/dir/?api=1&origin=${orig}&destination=${dest}`
      : `https://www.google.com/maps/search/?api=1&query=${orig}`;
  }, [carForm.pickupAddress, carForm.dropoffAddress, selectedVehicle]);

  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS not supported on this browser.');
      return;
    }
    setGpsStatus('Locating GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const pinUrl = `https://www.google.com/maps?q=${lat},${lng}`;
        setCarForm(prev => ({
          ...prev,
          pickupAddress: `${lat}, ${lng} (${selectedVehicle?.town || 'PNG'})`,
          googleMapsLink: pinUrl
        }));
        setGpsStatus('Live GPS pin captured ✓');
      },
      () => setGpsStatus('Location permission denied. Type address or paste Google Maps link.')
    );
  };

  const filteredCatalog = useMemo(
    () => catalog.filter(c => publicTab === 'organics' ? c.division === 'Tunz Organics' : c.division === 'Tech & Merch'),
    [catalog, publicTab]
  );
  const selectedProduct = useMemo(
    () => filteredCatalog.find(c => c.id === orderForm.itemId) || filteredCatalog[0],
    [filteredCatalog, orderForm.itemId]
  );
  const effectiveProductPrice = (selectedProduct?.onSale && Number(selectedProduct?.salePrice) > 0)
    ? Number(selectedProduct.salePrice)
    : Number(selectedProduct?.unitPrice || 0);
  const orderTotal = effectiveProductPrice * Number(orderForm.quantity || 1);

  const handleCarSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    const id = `TC-BK-2026-${String(inquiries.length + 101).padStart(3, '0')}`;
    const mapNote = carForm.googleMapsLink ? ` • Map Pin: ${carForm.googleMapsLink}` : '';
    const scheduleStr = isFlatTripService
      ? `${carForm.startDate} (1 Trip)`
      : `${carForm.startDate} to ${carForm.endDate} (${rentalDays} ${rentalDays === 1 ? 'Day' : 'Days'})`;
    const extraInfo = `${selectedCarService.title} • ${scheduleStr} • Pickup: ${carForm.pickupAddress} → Dropoff: ${carForm.dropoffAddress}${
      carForm.serviceNotes ? ` • Note: ${carForm.serviceNotes}` : ''
    }${carForm.licenseNo ? ` • Lic: ${carForm.licenseNo}` : ''}${mapNote}`;

    const record = {
      id,
      division: 'Tunz Cars',
      serviceType: selectedCarService.title,
      pricingMode: selectedCarService.pricingMode || 'per_day',
      clientName: carForm.clientName,
      organization: carForm.organization,
      phone: carForm.phone,
      email: carForm.email,
      itemSummary: `${selectedCarService.title}: ${selectedVehicle.name} (${selectedVehicle.plate} • ${selectedVehicle.town || 'Kavieng'})`,
      startDate: carForm.startDate,
      endDate: isFlatTripService ? carForm.startDate : carForm.endDate,
      qty: rentalDays,
      unitLabel: isFlatTripService ? 'Trip' : (rentalDays === 1 ? 'Day' : 'Days'),
      unitRate: isFlatTripService
        ? Number(selectedCarService.rate || 65)
        : Number(selectedVehicle.dailyRate || 250) + Number(selectedCarService.rate || 0),
      totalAmount: rentalTotal,
      pickupAddress: carForm.pickupAddress,
      dropoffAddress: carForm.dropoffAddress,
      googleMapsLink: carForm.googleMapsLink || googleMapsDirectionsUrl,
      details: extraInfo,
      status: 'Pending Approval',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setInquiries(prev => [record, ...prev]);
    await saveCloud('inquiries', id, record);
    setSubmitSuccess(record);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const prefix = selectedProduct.division === 'Tunz Organics' ? 'TO-ORD' : 'TA-REQ';
    const id = `${prefix}-2026-${String(inquiries.length + 101).padStart(3, '0')}`;
    const record = {
      id,
      division: selectedProduct.division,
      clientName: orderForm.clientName,
      organization: orderForm.organization,
      phone: orderForm.phone,
      email: orderForm.email,
      itemSummary: `${selectedProduct.name}${selectedProduct.onSale ? ' [ON SALE]' : ''}${selectedProduct.itemType ? ` [${selectedProduct.itemType}]` : ''}`,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date().toISOString().slice(0, 10),
      qty: Number(orderForm.quantity || 1),
      unitLabel: 'Units',
      unitRate: effectiveProductPrice,
      totalAmount: orderTotal,
      details: `Delivery: ${orderForm.deliveryLocation}${orderForm.notes ? ` • ${orderForm.notes}` : ''}`,
      status: 'Pending Approval',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setInquiries(prev => [record, ...prev]);
    await saveCloud('inquiries', id, record);
    setSubmitSuccess(record);
  };

  const handleProofFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const compressed = await compressImageFile(file, 850, 0.72);
      setClientPayForm(prev => ({ ...prev, receiptImage: compressed, receiptFileName: file.name }));
    } catch (err) {
      console.error('Image upload error:', err);
    } finally {
      setUploadingProof(false);
    }
  };

  const handleClientPaymentSubmit = async (e) => {
    e.preventDefault();
    const id = `TA-PROOF-${String(paymentSubmissions.length + 101).padStart(3, '0')}`;
    const amt = Number(clientPayForm.amountPaid || 0);
    const record = {
      id,
      division: clientPayForm.division,
      bookingOrDocRef: clientPayForm.bookingOrDocRef.trim().toUpperCase(),
      payerName: clientPayForm.payerName,
      phone: clientPayForm.phone,
      amountPaid: amt,
      paymentDate: clientPayForm.paymentDate,
      method: clientPayForm.method,
      bankReference: clientPayForm.bankReference,
      receiptImage: clientPayForm.receiptImage,
      receiptFileName: clientPayForm.receiptFileName,
      status: 'Pending Verification',
      submittedAt: new Date().toISOString().slice(0, 10)
    };
    setPaymentSubmissions(prev => [record, ...prev]);
    await saveCloud('payment_submissions', id, record);
    setSubmitSuccess({
      id,
      isPaymentProof: true,
      division: record.division,
      itemSummary: `Payment Proof (${record.method}) — Ref: ${record.bankReference}`,
      qty: 1,
      unitRate: amt,
      totalAmount: amt,
      details: `Linked Ref: ${record.bookingOrDocRef || 'General Payment'} • Payer: ${record.payerName}`
    });
  };

  // Auto-Generate Official Receipt linked directly to income revenue
  const verifyPaymentSubmission = async (sub) => {
    const receiptNum = `TA-RCT-2026-${String(documents.length + 1).padStart(3, '0')}`;
    const updatedSub = { ...sub, status: 'Verified & Receipted', generatedReceiptId: receiptNum };
    setPaymentSubmissions(prev => prev.map(s => s.id === sub.id ? updatedSub : s));
    await saveCloud('payment_submissions', sub.id, updatedSub);

    const refKey = (sub.bookingOrDocRef || '').toUpperCase();
    const matchedDoc = documents.find(d => d.id.toUpperCase() === refKey);
    const matchedInquiry = inquiries.find(inq => inq.id.toUpperCase() === refKey);

    let generatedReceiptObj = null;

    if (matchedDoc) {
      const newPaid = Number(matchedDoc.paidAmount || 0) + Number(sub.amountPaid || 0);
      const full = newPaid >= matchedDoc.totalAmount;
      const resolvedQty = Math.max(1, Number(matchedDoc.qty || 1));
      generatedReceiptObj = {
        ...matchedDoc,
        qty: resolvedQty,
        unitLabel: matchedDoc.unitLabel || (matchedDoc.division === 'Tunz Cars' ? (resolvedQty === 1 ? 'Day' : 'Days') : 'Units'),
        paidAmount: newPaid,
        type: 'Official Receipt',
        status: full ? 'Paid in Full' : 'Part Paid',
        clientContact: matchedDoc.clientContact || sub.phone,
        paymentRef: sub.bankReference,
        receiptSent: false
      };
      setDocuments(prev => prev.map(d => d.id === matchedDoc.id ? generatedReceiptObj : d));
      await saveCloud('documents', matchedDoc.id, generatedReceiptObj);
    } else {
      const resolvedQty = matchedInquiry ? Math.max(1, Number(matchedInquiry.qty || 1)) : 1;
      const resolvedUnitRate = matchedInquiry?.unitRate
        ? Number(matchedInquiry.unitRate)
        : Number(sub.amountPaid || 0) / resolvedQty;
      const resolvedLabel = matchedInquiry?.unitLabel || (
        sub.division === 'Tunz Cars'
          ? (matchedInquiry?.pricingMode === 'flat_trip' ? 'Trip' : (resolvedQty === 1 ? 'Day' : 'Days'))
          : 'Units'
      );

      generatedReceiptObj = {
        id: receiptNum,
        division: sub.division,
        type: 'Official Receipt',
        status: 'Paid in Full',
        date: sub.paymentDate || new Date().toISOString().slice(0, 10),
        clientName: matchedInquiry?.organization
          ? `${matchedInquiry.organization} (${sub.payerName})`
          : sub.payerName,
        clientContact: sub.phone,
        itemSummary: matchedInquiry?.itemSummary || `${sub.division} Payment (${sub.method})`,
        startDate: matchedInquiry?.startDate || sub.paymentDate,
        endDate: matchedInquiry?.endDate || sub.paymentDate,
        qty: resolvedQty,
        unitLabel: resolvedLabel,
        unitRate: resolvedUnitRate,
        totalAmount: Number(sub.amountPaid || 0),
        paidAmount: Number(sub.amountPaid || 0),
        paymentRef: sub.bankReference,
        receiptSent: false,
        notes: matchedInquiry?.details
          ? `${matchedInquiry.details} • Paid Ref: ${sub.bankReference}`
          : `Verified Payment Ref: ${sub.bankReference} via ${sub.method}${sub.bookingOrDocRef ? ` • Booking/Ref: ${sub.bookingOrDocRef}` : ''}`
      };
      setDocuments(prev => [generatedReceiptObj, ...prev]);
      await saveCloud('documents', receiptNum, generatedReceiptObj);
    }

    const payId = `TA-PAY-${String(payments.length + 1).padStart(3, '0')}`;
    const payRec = {
      id: payId,
      docId: generatedReceiptObj.id,
      date: sub.paymentDate,
      amount: Number(sub.amountPaid || 0),
      method: sub.method,
      reference: `${sub.bankReference} (Verified from ${sub.payerName})`,
      receiptImage: sub.receiptImage || ''
    };
    setPayments(prev => [payRec, ...prev]);
    await saveCloud('payments', payId, payRec);

    if (matchedInquiry) {
      const updInq = { ...matchedInquiry, status: 'Approved & Invoiced', receiptId: generatedReceiptObj.id };
      setInquiries(prev => prev.map(x => x.id === matchedInquiry.id ? updInq : x));
      await saveCloud('inquiries', matchedInquiry.id, updInq);
    }

    setReceiptBanner(generatedReceiptObj);
    setAdminTab('receipts');
  };

  const markReceiptSent = async (docItem) => {
    const updated = { ...docItem, receiptSent: true, sentAt: new Date().toISOString().slice(0, 10) };
    setDocuments(prev => prev.map(d => d.id === docItem.id ? updated : d));
    await saveCloud('documents', docItem.id, updated);
    if (receiptBanner?.id === docItem.id) {
      setReceiptBanner(updated);
    }
  };

  const handlePinUnlock = (e) => {
    e.preventDefault();
    if (pinInput === (settings.adminPin || '2026')) {
      setMode('admin');
      setShowPinModal(false);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('Invalid PIN. Check Owner PIN.');
    }
  };

  const confirmEditAndApproveInquiry = async (editedInq) => {
    const isFlat = editedInq.pricingMode === 'flat_trip' || editedInq.unitLabel === 'Trip';
    const resolvedQty = Math.max(1, Number(editedInq.qty || 1));
    const resolvedUnitLabel = editedInq.division === 'Tunz Cars'
      ? (isFlat ? 'Trip' : (resolvedQty === 1 ? 'Day' : 'Days'))
      : (editedInq.unitLabel || 'Units');
    const resolvedRate = Number(editedInq.unitRate || 0);
    const cleanExtras = Array.isArray(editedInq.extraItems)
      ? editedInq.extraItems
          .filter(x => String(x?.name || '').trim() || Number(x?.unitRate || 0) > 0)
          .map((x, i) => ({
            id: x.id || `extra-${i}`,
            name: String(x.name || 'Additional Item'),
            qty: Math.max(1, Number(x.qty || 1)),
            unitLabel: x.unitLabel || 'Units',
            unitRate: Number(x.unitRate || 0)
          }))
      : [];
    const extrasSum = cleanExtras.reduce((s, x) => s + x.qty * x.unitRate, 0);
    const resolvedTotal = resolvedQty * resolvedRate + extrasSum;

    const updatedInq = {
      ...editedInq,
      qty: resolvedQty,
      unitLabel: resolvedUnitLabel,
      unitRate: resolvedRate,
      extraItems: cleanExtras,
      totalAmount: resolvedTotal,
      status: 'Approved & Quoted'
    };

    setInquiries(prev => prev.map(x => x.id === updatedInq.id ? updatedInq : x));
    await saveCloud('inquiries', updatedInq.id, updatedInq);

    const qtId = `TA-QT-2026-${String(documents.length + 1).padStart(3, '0')}`;
    const newQuoteDoc = {
      id: qtId,
      division: updatedInq.division,
      type: 'Quotation',
      status: 'Sent',
      date: new Date().toISOString().slice(0, 10),
      clientName: updatedInq.organization
        ? `${updatedInq.organization} (${updatedInq.clientName})`
        : updatedInq.clientName,
      clientContact: updatedInq.phone || '',
      clientEmail: updatedInq.email || '',
      itemSummary: updatedInq.itemSummary,
      startDate: updatedInq.startDate,
      endDate: updatedInq.endDate,
      qty: resolvedQty,
      unitLabel: resolvedUnitLabel,
      unitRate: resolvedRate,
      extraItems: cleanExtras,
      totalAmount: resolvedTotal,
      paidAmount: 0,
      notes: `${updatedInq.details || ''} • Request Ref: ${updatedInq.id}`
    };

    setDocuments(prev => [newQuoteDoc, ...prev]);
    await saveCloud('documents', qtId, newQuoteDoc);

    const savedPdfName = await generateAndSaveQuotePdf(newQuoteDoc, settings);

    setApproveModal({ open: false, inquiry: null });
    setApprovedQuoteBanner({ doc: newQuoteDoc, fileName: savedPdfName || `${qtId}.pdf` });
    if (!savedPdfName) {
      setPreviewDoc(newQuoteDoc);
    }
  };

  const declineInquiry = async (inq) => {
    const updated = { ...inq, status: 'Declined / Cancelled' };
    setInquiries(prev => prev.map(x => x.id === inq.id ? updated : x));
    await saveCloud('inquiries', inq.id, updated);
  };

  const declinePaymentSubmission = async (sub) => {
    const updated = { ...sub, status: 'Declined' };
    setPaymentSubmissions(prev => prev.map(s => s.id === sub.id ? updated : s));
    await saveCloud('payment_submissions', sub.id, updated);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const cleanedWa = String(settings.whatsappNumber || '').replace(/[^0-9]/g, '');
    const updated = { ...settings, whatsappNumber: cleanedWa || '67579625068' };
    setSettings(updated);
    await saveCloud('config', 'site_settings', updated);
    setSettingsSavedBanner(true);
    setTimeout(() => setSettingsSavedBanner(false), 3000);
  };

  const saveVehicle = async (v) => {
    const isNew = !v.id;
    const id = v.id || `TC-VEH-${String(vehicles.length + 1).padStart(2, '0')}`;
    const rec = {
      ...v,
      id,
      region: v.region || 'New Guinea Islands (NGI)',
      town: v.town || 'Kavieng',
      dailyRate: Number(v.dailyRate || 250),
      odometer: Number(v.odometer || 0),
      nextServiceKm: Number(v.nextServiceKm || 5000),
      images: Array.isArray(v.images) ? v.images : []
    };
    setVehicles(prev => isNew ? [...prev, rec] : prev.map(x => x.id === id ? rec : x));
    await saveCloud('vehicles', id, rec);
    setVehModal({ open: false, data: null });
  };

  const saveCarService = async (srv) => {
    const isNew = !srv.id;
    const id = srv.id || `TC-SRV-${String(carServices.length + 1).padStart(2, '0')}`;
    const rec = { ...srv, id, rate: Number(srv.rate || 0), active: srv.active !== false };
    setCarServices(prev => isNew ? [...prev, rec] : prev.map(x => x.id === id ? rec : x));
    await saveCloud('car_services', id, rec);
    setSrvModal({ open: false, data: null });
  };

  const saveCatalogItem = async (item) => {
    const isNew = !item.id;
    const id = item.id || `TA-SKU-${String(catalog.length + 1).padStart(2, '0')}`;
    const rec = {
      ...item,
      id,
      itemType: item.itemType || 'Product',
      unitPrice: Number(item.unitPrice || 0),
      salePrice: Number(item.salePrice || 0),
      onSale: Boolean(item.onSale && Number(item.salePrice) > 0),
      stock: Number(item.stock || 0),
      images: Array.isArray(item.images) ? item.images : []
    };
    setCatalog(prev => isNew ? [...prev, rec] : prev.map(x => x.id === id ? rec : x));
    await saveCloud('catalog', id, rec);
    setCatModal({ open: false, data: null });
  };

  const saveDocument = async (d) => {
    const isNew = !d.id;
    const prefix = d.type === 'Quotation' ? 'TA-QT' : d.type === 'Proforma Invoice' ? 'TA-PI' : 'TA-RCT';
    const id = d.id || `${prefix}-2026-${String(documents.length + 1).padStart(3, '0')}`;
    const isCars = d.division === 'Tunz Cars';
    const isTrip = d.unitLabel === 'Trip';
    const qty = Math.max(1, Number(d.qty || 1));
    const unitLabel = isCars
      ? (isTrip ? 'Trip' : (qty === 1 ? 'Day' : 'Days'))
      : (d.unitLabel || 'Units');
    const unitRate = Number(d.unitRate || 0);
    const cleanExtras = Array.isArray(d.extraItems)
      ? d.extraItems
          .filter(x => String(x?.name || '').trim() || Number(x?.unitRate || 0) > 0)
          .map((x, i) => ({
            id: x.id || `bank-line-${i}`,
            name: String(x.name || 'Catalog Item'),
            qty: Math.max(1, Number(x.qty || 1)),
            unitLabel: x.unitLabel || 'Units',
            unitRate: Number(x.unitRate || 0)
          }))
      : [];
    const extrasSum = cleanExtras.reduce((s, x) => s + x.qty * x.unitRate, 0);
    const totalAmount = qty * unitRate + extrasSum;
    const rec = {
      ...d,
      id,
      qty,
      unitLabel,
      unitRate,
      extraItems: cleanExtras,
      totalAmount,
      paidAmount: d.type === 'Official Receipt' ? totalAmount : Number(d.paidAmount || 0)
    };
    setDocuments(prev => isNew ? [rec, ...prev] : prev.map(x => x.id === id ? rec : x));
    await saveCloud('documents', id, rec);
    setDocModal({ open: false, data: null });
  };

  const logPayment = async (p) => {
    const id = `TA-PAY-${String(payments.length + 1).padStart(3, '0')}`;
    const amt = Number(p.amount || 0);
    const rec = { id, ...p, amount: amt };
    setPayments(prev => [rec, ...prev]);
    await saveCloud('payments', id, rec);

    if (p.docId) {
      const target = documents.find(x => x.id === p.docId);
      if (target) {
        const newPaid = Number(target.paidAmount || 0) + amt;
        const full = newPaid >= target.totalAmount;
        const updated = {
          ...target,
          paidAmount: newPaid,
          type: full ? 'Official Receipt' : target.type,
          status: full ? 'Paid in Full' : 'Part Paid'
        };
        setDocuments(prev => prev.map(x => x.id === target.id ? updated : x));
        await saveCloud('documents', target.id, updated);
      }
    }
    setPayModal(false);
  };

  const logExpense = async (ex) => {
    const id = `TA-EXP-${String(expenses.length + 1).padStart(3, '0')}`;
    const rec = { id, ...ex, amount: Number(ex.amount || 0) };
    setExpenses(prev => [rec, ...prev]);
    await saveCloud('expenses', id, rec);
    setExpModal(false);
  };

  // Actual Realized Income Engine:
  // Counts actual verified/logged payments in `payments`, plus any `Official Receipt` / `Paid in Full`
  // document that has not already been logged as a payment in `payments` (avoiding duplicates/double-counts).
  // Unpaid Quotations, unpaid Proforma Invoices, and unverified payment proofs are excluded from actuals.
  const receiptIncomeEntries = useMemo(() => {
    const paymentDocIds = new Set(payments.map(p => p.docId).filter(Boolean));
    const docById = new Map(documents.map(d => [d.id, d]));

    const actualPayments = payments.map(p => {
      const linkedDoc = p.docId ? docById.get(p.docId) : null;
      return {
        id: p.id,
        docId: p.docId || '',
        date: p.date || new Date().toISOString().slice(0, 10),
        division: linkedDoc?.division || 'Group Ledger',
        clientName: linkedDoc?.clientName || p.reference || 'Verified Payment',
        itemSummary: linkedDoc?.itemSummary || p.method || 'Bank Transfer',
        source: linkedDoc ? `Receipt (${linkedDoc.id})` : `Actual Payment (${p.id})`,
        amount: Number(p.amount || 0)
      };
    });

    const standaloneReceipts = documents
      .filter(d => (d.type === 'Official Receipt' || d.status === 'Paid in Full') && !paymentDocIds.has(d.id))
      .map(d => ({
        id: d.id,
        docId: d.id,
        date: d.date || new Date().toISOString().slice(0, 10),
        division: d.division || 'Tunz Cars',
        clientName: d.clientName || 'Customer',
        itemSummary: d.itemSummary || d.id,
        source: `Official Receipt (${d.id})`,
        amount: Number(d.paidAmount || d.totalAmount || 0)
      }));

    return [...actualPayments, ...standaloneReceipts];
  }, [documents, payments]);

  const metrics = useMemo(() => {
    const collected = receiptIncomeEntries.reduce((s, r) => s + Number(r.amount || 0), 0);
    const billed = documents.filter(d => d.type !== 'Quotation').reduce((s, d) => s + Number(d.totalAmount || 0), 0);
    const gst = collected - collected / 1.1;
    const exp = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    return { collected, receivables: Math.max(0, billed - collected), gst, exp, net: collected - exp };
  }, [receiptIncomeEntries, documents, expenses]);

  // Period-specific reports for Administrator Financial & Tax Portal
  const weeklyReport = useMemo(() => {
    const win = getWeekWindow(reportWeekDate);
    const weekIncome = receiptIncomeEntries.filter(r => r.date >= win.start && r.date <= win.end);
    const weekExpenses = expenses.filter(e => e.date >= win.start && e.date <= win.end);
    const grossIncome = weekIncome.reduce((s, r) => s + Number(r.amount || 0), 0);
    const totalExp = weekExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const gstIncluded = grossIncome - grossIncome / 1.1;
    const actualWeeklyProfit = grossIncome - totalExp;
    const profitBase = Math.max(0, actualWeeklyProfit);
    const weeklyTithe10 = profitBase * 0.10;
    const srAbelCharity15 = profitBase * 0.15;
    const retainedAfterTitheCharity = actualWeeklyProfit - weeklyTithe10 - srAbelCharity15;
    return {
      ...win,
      weekIncome,
      weekExpenses,
      actualWeeklyRevenue: grossIncome,
      actualWeeklyExpenses: totalExp,
      grossIncome,
      totalExp,
      gstIncluded,
      netWeekly: actualWeeklyProfit,
      actualWeeklyProfit,
      profitBase,
      weeklyTithe10,
      srAbelCharity15,
      retainedAfterTitheCharity
    };
  }, [reportWeekDate, receiptIncomeEntries, expenses]);

  const monthlyBalanceSheet = useMemo(() => {
    const mPrefix = reportMonth || new Date().toISOString().slice(0, 7);
    const monthReceipts = receiptIncomeEntries.filter(r => String(r.date || '').startsWith(mPrefix));
    const monthExpenses = expenses.filter(e => String(e.date || '').startsWith(mPrefix));
    const monthInvoices = documents.filter(d => d.type === 'Proforma Invoice' && d.status !== 'Paid in Full' && String(d.date || '').startsWith(mPrefix));

    const cashReceipts = monthReceipts.reduce((s, r) => s + Number(r.amount || 0), 0);
    const accountsReceivable = monthInvoices.reduce((s, d) => s + Math.max(0, Number(d.totalAmount || 0) - Number(d.paidAmount || 0)), 0);
    const inventoryValue = catalog.reduce((s, c) => s + (c.itemType === 'Service' ? 0 : Number(c.stock || 0) * Number(c.unitPrice || 0)), 0);
    const fleetBookValue = vehicles.length * 25000; // Baseline asset valuation per registered fleet unit
    const totalAssets = cashReceipts + accountsReceivable + inventoryValue + fleetBookValue;

    const gstPayable = cashReceipts - cashReceipts / 1.1;
    const monthExpTotal = monthExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const totalLiabilities = gstPayable + monthExpTotal;
    const totalEquity = totalAssets - totalLiabilities;

    return {
      month: mPrefix,
      cashReceipts,
      accountsReceivable,
      inventoryValue,
      fleetBookValue,
      totalAssets,
      gstPayable,
      monthExpTotal,
      totalLiabilities,
      totalEquity
    };
  }, [reportMonth, receiptIncomeEntries, expenses, documents, catalog, vehicles]);

  const yearlyTaxReturn = useMemo(() => {
    const yr = reportTaxYear || new Date().toISOString().slice(0, 4);
    const yearReceipts = receiptIncomeEntries.filter(r => String(r.date || '').startsWith(yr));
    const yearExpenses = expenses.filter(e => String(e.date || '').startsWith(yr));

    const grossTurnover = yearReceipts.reduce((s, r) => s + Number(r.amount || 0), 0);
    const gstCollected10Pct = grossTurnover - grossTurnover / 1.1;
    const netSalesExclGst = grossTurnover / 1.1;
    const allowableDeductions = yearExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const taxableNetProfit = Math.max(0, netSalesExclGst - allowableDeductions);
    const estimatedCorporateTax30Pct = taxableNetProfit * 0.3;

    return {
      year: yr,
      receiptCount: yearReceipts.length,
      grossTurnover,
      netSalesExclGst,
      gstCollected10Pct,
      allowableDeductions,
      taxableNetProfit,
      estimatedCorporateTax30Pct
    };
  }, [reportTaxYear, receiptIncomeEntries, expenses]);

  const officialReceipts = useMemo(
    () => documents.filter(d => d.type === 'Official Receipt' || d.status === 'Paid in Full'),
    [documents]
  );

  const matchedCustomerReceipts = useMemo(() => {
    const q = receiptLookupInput.trim().toUpperCase();
    if (!q) return officialReceipts;
    return officialReceipts.filter(r =>
      String(r.id || '').toUpperCase().includes(q) ||
      String(r.clientName || '').toUpperCase().includes(q) ||
      String(r.paymentRef || '').toUpperCase().includes(q) ||
      String(r.notes || '').toUpperCase().includes(q)
    );
  }, [officialReceipts, receiptLookupInput]);

  const exportCSV = (filename, rows) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]).filter(k => k !== 'receiptImage' && k !== 'images');
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const pendingProofsCount = paymentSubmissions.filter(s => s.status === 'Pending Verification').length;
  const pendingInquiriesCount = inquiries.filter(i => i.status === 'Pending Approval').length;
  const waNumber = String(settings.whatsappNumber || '67579625068').replace(/[^0-9]/g, '');

  const getDocQtyAndLabel = (docItem) => {
    const isCars = docItem.division === 'Tunz Cars';
    const isTrip = docItem.unitLabel === 'Trip';
    const qtyVal = Math.max(1, Number(docItem.qty || 1));
    const unitLabel = isCars
      ? (isTrip ? 'Trip' : (qtyVal === 1 ? 'Day' : 'Days'))
      : (docItem.unitLabel || 'Units');
    return { qtyVal, unitLabel };
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-[#162238] text-white border-b-4 border-[#9A7B3E] sticky top-0 z-30 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="bg-white rounded-xl p-1 shadow-md flex items-center justify-center shrink-0">
              <img src={settings.taLogoUrl || DEFAULT_TA_LOGO} alt="Tunz Accessories Logo" className="h-11 w-11 rounded-lg object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-wide uppercase">{settings.companyName || 'TUNZ ACCESSORIES'}</h1>
                <span className="text-[10px] uppercase tracking-widest bg-[#9A7B3E]/20 text-[#E5C98B] border border-[#9A7B3E]/40 px-2 py-0.5 rounded">
                  Group Holding • PNG
                </span>
              </div>
              <p className="text-xs text-slate-300">
                IPA Reg #: {settings.ipaNumber} • IRC TIN: {settings.tinNumber} • WhatsApp: {settings.phoneDisplay}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { setMode('public'); setSubmitSuccess(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mode === 'public' ? 'bg-[#9A7B3E] text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Client Storefront & Payments
            </button>
            {mode === 'admin' ? (
              <button
                onClick={() => setMode('public')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#9E2A2B] text-white flex items-center gap-1.5"
              >
                <Unlock className="w-3.5 h-3.5" /> Lock Admin
              </button>
            ) : (
              <button
                onClick={() => setShowPinModal(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-200 hover:bg-slate-700 flex items-center gap-1.5 border border-slate-600"
              >
                <Lock className="w-3.5 h-3.5 text-[#E5C98B]" /> Owner Admin
              </button>
            )}
          </div>
        </div>
      </header>

      {mode === 'public' && (
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="bg-gradient-to-r from-[#162238] via-[#1f304f] to-[#162238] text-white rounded-2xl p-6 md:p-8 mb-6 shadow-lg border border-[#9A7B3E]/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#E5C98B] mb-1.5">
                {settings.tagline}
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
                {settings.companyName}
              </h2>
              <p className="text-sm text-slate-300 mb-4">{settings.heroDescription}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200">
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1 rounded-lg hover:bg-emerald-600/30 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp: {settings.phoneDisplay}
                </a>
                <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#E5C98B]" /> {settings.email}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#E5C98B]" /> NGI • Southern • Momase • Highlands</span>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 shadow-xl border-2 border-[#9A7B3E] shrink-0">
              <img src={settings.taLogoUrl || DEFAULT_TA_LOGO} alt="Tunz Accessories Official Brand" className="h-24 w-24 md:h-28 md:w-28 rounded-xl object-contain" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            <button
              onClick={() => { setPublicTab('cars'); setSubmitSuccess(null); }}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-center gap-3 ${
                publicTab === 'cars' ? 'bg-white border-[#9A7B3E] shadow-md' : 'bg-white/70 border-slate-200 hover:bg-white'
              }`}
            >
              <img src={settings.tcLogoUrl || DEFAULT_TC_LOGO} alt="Tunz Cars Logo" className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-100 p-0.5 shrink-0" />
              <div>
                <div className="text-[10px] font-bold uppercase text-[#9A7B3E]">Subsidiary 01</div>
                <div className="font-extrabold text-sm text-slate-900">Tunz Cars</div>
                <div className="text-[11px] text-slate-500">Hire, Chauffeur & Parcels</div>
              </div>
            </button>

            <button
              onClick={() => {
                setPublicTab('organics');
                setSubmitSuccess(null);
                const firstOrg = catalog.find(c => c.division === 'Tunz Organics');
                if (firstOrg) setOrderForm(f => ({ ...f, itemId: firstOrg.id, quantity: 10 }));
              }}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-center gap-3 ${
                publicTab === 'organics' ? 'bg-white border-[#9A7B3E] shadow-md' : 'bg-white/70 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="w-12 h-12 rounded-lg bg-emerald-800 text-emerald-100 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-emerald-700">Subsidiary 02</div>
                <div className="font-extrabold text-sm text-slate-900">Tunz Organics</div>
                <div className="text-[11px] text-slate-500">Coconut Oil Products</div>
              </div>
            </button>

            <button
              onClick={() => {
                setPublicTab('tech');
                setSubmitSuccess(null);
                const firstTech = catalog.find(c => c.division === 'Tech & Merch');
                if (firstTech) setOrderForm(f => ({ ...f, itemId: firstTech.id, quantity: 1 }));
              }}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-center gap-3 ${
                publicTab === 'tech' ? 'bg-white border-[#9A7B3E] shadow-md' : 'bg-white/70 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="w-12 h-12 rounded-lg bg-[#9E2A2B] text-white flex items-center justify-center shrink-0">
                <Laptop className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-[#9E2A2B]">Division 03</div>
                <div className="font-extrabold text-sm text-slate-900">Tech & Merch</div>
                <div className="text-[11px] text-slate-500">Products, Services & Sale</div>
              </div>
            </button>

            <button
              onClick={() => { setPublicTab('pay'); setSubmitSuccess(null); }}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-center gap-3 ${
                publicTab === 'pay' ? 'bg-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20' : 'bg-white/70 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="w-12 h-12 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-emerald-700">Customer Billing</div>
                <div className="font-extrabold text-sm text-slate-900">Payment Portal</div>
                <div className="text-[11px] text-slate-500">Pay & Upload Receipt Slip</div>
              </div>
            </button>
          </div>

          {submitSuccess ? (
            <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 max-w-2xl mx-auto text-center shadow-lg">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9A7B3E]">{submitSuccess.division}</span>
              <h3 className="text-2xl font-bold text-slate-900 mb-1">
                {submitSuccess.isPaymentProof ? 'Payment Proof Uploaded!' : 'Request Submitted Successfully!'}
              </h3>
              <p className="text-sm text-slate-600 mb-4">
                Tracking Reference: <span className="font-mono font-bold text-[#162238]">{submitSuccess.id}</span>
              </p>
              <div className="bg-slate-50 rounded-xl p-4 text-left text-sm space-y-1.5 mb-6 border border-slate-200">
                <p><strong>Summary:</strong> {submitSuccess.itemSummary}</p>
                {!submitSuccess.isPaymentProof && (
                  <p>
                    <strong>Duration / Quantity:</strong>{' '}
                    {submitSuccess.qty} {submitSuccess.unitLabel || 'Days'} × {formatPGK(submitSuccess.unitRate)}
                    {submitSuccess.division === 'Tunz Cars' && submitSuccess.startDate && (
                      <span> ({submitSuccess.startDate} to {submitSuccess.endDate})</span>
                    )}
                  </p>
                )}
                <p><strong>Details:</strong> {submitSuccess.details}</p>
                {submitSuccess.googleMapsLink && (
                  <p>
                    <strong>Google Maps Route:</strong>{' '}
                    <a href={submitSuccess.googleMapsLink} target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold">
                      Open Location Pin / Route
                    </a>
                  </p>
                )}
                <p><strong>Amount (PGK):</strong> <span className="font-bold text-[#9E2A2B]">{formatPGK(submitSuccess.totalAmount)}</span></p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                {!submitSuccess.isPaymentProof && (
                  <button
                    onClick={() => {
                      setClientPayForm(p => ({
                        ...p,
                        division: submitSuccess.division,
                        bookingOrDocRef: submitSuccess.id,
                        amountPaid: submitSuccess.totalAmount
                      }));
                      setPublicTab('pay');
                      setSubmitSuccess(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#162238] hover:bg-slate-800 text-white font-semibold text-sm flex items-center gap-2"
                  >
                    <CreditCard className="w-4 h-4 text-[#E5C98B]" /> Pay Now & Upload Receipt
                  </button>
                )}
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                    submitSuccess.isPaymentProof
                      ? `Hello ${settings.companyName}, I uploaded payment proof ${submitSuccess.id} for ${formatPGK(submitSuccess.totalAmount)}. ${submitSuccess.details}`
                      : `Hello ${settings.companyName} (${submitSuccess.division}), I submitted request ${submitSuccess.id} for ${submitSuccess.itemSummary} (${submitSuccess.qty} ${submitSuccess.unitLabel || 'Days'}, Total: ${formatPGK(submitSuccess.totalAmount)}).`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center gap-2"
                >
                  <Send className="w-4 h-4" /> Notify via WhatsApp
                </a>
                <button
                  onClick={() => setSubmitSuccess(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-sm"
                >
                  Back to Portal
                </button>
              </div>
            </div>
          ) : publicTab === 'pay' ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="space-y-4">
                  <div className="bg-[#162238] text-white rounded-2xl p-6 shadow-md border-t-4 border-[#9A7B3E]">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#E5C98B]">Official Settlement Account</span>
                    <h3 className="text-xl font-extrabold mt-1 mb-4">Bank Transfer Details</h3>
                    <div className="space-y-3 text-sm bg-slate-900/60 p-4 rounded-xl border border-slate-700">
                      <div>
                        <p className="text-[11px] text-slate-400">Bank & Branch</p>
                        <p className="font-bold">{settings.bankName}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Account Name</p>
                        <p className="font-bold">{settings.accountName}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Account Number</p>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <span className="font-mono text-lg font-extrabold text-[#E5C98B]">{settings.accountNumber}</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(settings.accountNumber);
                              setCopiedAcc(true);
                              setTimeout(() => setCopiedAcc(false), 2000);
                            }}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" /> {copiedAcc ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">IRC TIN / IPA Registration</p>
                        <p className="text-xs font-mono">TIN: {settings.tinNumber} • IPA: {settings.ipaNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                  <h3 className="text-xl font-extrabold text-[#162238] mb-1">Submit Payment Reference & Receipt Slip</h3>
                  <p className="text-xs text-slate-500 mb-6">
                    As soon as the Administrator verifies your payment, your Official GST Receipt is generated and ready to send or print below.
                  </p>

                  <form onSubmit={handleClientPaymentSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Subsidiary / Division *</label>
                        <select
                          value={clientPayForm.division}
                          onChange={e => setClientPayForm({ ...clientPayForm, division: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                        >
                          <option>Tunz Cars</option>
                          <option>Tunz Organics</option>
                          <option>Tech & Merch</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Booking ID or Invoice #</label>
                        <input
                          type="text"
                          placeholder="e.g., TC-BK-2026-101 or TA-PI-2026-001"
                          value={clientPayForm.bookingOrDocRef}
                          onChange={e => setClientPayForm({ ...clientPayForm, bookingOrDocRef: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-mono uppercase"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Payer / Organization Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name or Institution"
                          value={clientPayForm.payerName}
                          onChange={e => setClientPayForm({ ...clientPayForm, payerName: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp Number *</label>
                        <input
                          type="text"
                          required
                          placeholder="+675 7XXX XXXX"
                          value={clientPayForm.phone}
                          onChange={e => setClientPayForm({ ...clientPayForm, phone: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Amount Paid (PGK) *</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          placeholder="e.g., 500.00"
                          value={clientPayForm.amountPaid}
                          onChange={e => setClientPayForm({ ...clientPayForm, amountPaid: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Date *</label>
                        <input
                          type="date"
                          required
                          value={clientPayForm.paymentDate}
                          onChange={e => setClientPayForm({ ...clientPayForm, paymentDate: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                        <select
                          value={clientPayForm.method}
                          onChange={e => setClientPayForm({ ...clientPayForm, method: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                        >
                          <option>BSP Mobile / Internet Banking</option>
                          <option>BSP Branch Cash Deposit</option>
                          <option>Interbank Transfer (Kina / Westpac / ANZ)</option>
                          <option>Government / Hospital LPO</option>
                          <option>Cash / EFTPOS at Pickup</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Transaction Reference / Receipt Number *</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter BSP Ref #, Receipt #, or LPO Number"
                        value={clientPayForm.bankReference}
                        onChange={e => setClientPayForm({ ...clientPayForm, bankReference: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Upload Screenshot or Photo of Payment Receipt (Optional)</label>
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-[#9A7B3E] rounded-xl p-5 cursor-pointer bg-slate-50/70 transition">
                        <Upload className="w-6 h-6 text-[#9A7B3E] mb-1.5" />
                        <span className="text-xs font-bold text-slate-700">
                          {uploadingProof
                            ? 'Compressing receipt image...'
                            : clientPayForm.receiptFileName
                            ? `Attached: ${clientPayForm.receiptFileName}`
                            : 'Click to select screenshot or deposit slip photo (JPG/PNG)'}
                        </span>
                        <input type="file" accept="image/*" onChange={handleProofFileChange} className="hidden" />
                      </label>
                    </div>

                    <button type="submit" disabled={uploadingProof} className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow transition">
                      Submit Payment Confirmation
                    </button>
                  </form>
                </div>
              </div>


            </div>
          ) : publicTab === 'cars' ? (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img src={settings.tcLogoUrl || DEFAULT_TC_LOGO} alt="Tunz Cars Official Logo" className="h-16 w-16 rounded-xl object-contain border border-slate-200 p-1 bg-white shadow-sm" />
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A7B3E]">A Subsidiary of {settings.companyName}</span>
                    <h3 className="text-xl font-extrabold text-[#162238]">Tunz Cars — Fleet Hire & Transport Services</h3>
                    <p className="text-xs text-slate-500">Filter by PNG Region & Town, inspect vehicle photos, and pin your exact location via Google Maps.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activeCarServices.map((srv) => {
                  const active = selectedCarService?.id === srv.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setCarForm(prev => ({ ...prev, serviceId: srv.id }))}
                      className={`p-4 rounded-xl border-2 text-left transition ${
                        active ? 'bg-[#162238] text-white border-[#9A7B3E] shadow-md' : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${active ? 'bg-[#9A7B3E] text-white' : 'bg-slate-100 text-slate-600'}`}>
                          {srv.badge || (srv.pricingMode === 'flat_trip' ? `Flat ${formatPGK(srv.rate)}` : srv.rate > 0 ? `+${formatPGK(srv.rate)}/day` : 'Daily Rate')}
                        </span>
                        {active && <span className="text-xs font-bold text-[#E5C98B]">Active ✓</span>}
                      </div>
                      <div className="font-extrabold text-sm mt-1">{srv.title}</div>
                      <div className={`text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>{srv.description}</div>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#162238]">
                  <MapPin className="w-4 h-4 text-[#9E2A2B]" /> Filter Fleet by PNG Location:
                </div>
                <select
                  value={filterRegion}
                  onChange={(e) => { setFilterRegion(e.target.value); setFilterTown('All'); }}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-slate-50"
                >
                  <option value="All">All 4 PNG Regions</option>
                  {Object.keys(PNG_REGIONS_AND_TOWNS).map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <select
                  value={filterTown}
                  onChange={(e) => setFilterTown(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-slate-50"
                >
                  <option value="All">All Towns</option>
                  {(filterRegion === 'All' ? Object.values(PNG_REGIONS_AND_TOWNS).flat() : PNG_REGIONS_AND_TOWNS[filterRegion] || []).map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-[#162238]">1. Select Fleet Vehicle ({publicVehicles.length} Available)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {publicVehicles.map((v) => {
                        const isSelected = selectedVehicle?.id === v.id;
                        const isAvail = v.status === 'Available';
                        return (
                          <div
                            key={v.id}
                            onClick={() => isAvail && setCarForm({ ...carForm, vehicleId: v.id })}
                            className={`rounded-xl border-2 p-5 transition cursor-pointer bg-white ${
                              isSelected ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/20 shadow-md' : isAvail ? 'border-slate-200 hover:border-slate-300' : 'border-slate-200 opacity-60 cursor-not-allowed'
                            }`}
                          >
                            <ItemPhotoGallery images={v.images} alt={v.name} onOpenLightbox={setLightbox} />
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#9A7B3E]">
                                {v.town || 'Kavieng'} • {v.category}
                              </span>
                              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${isAvail ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {v.status}
                              </span>
                            </div>
                            <h4 className="text-lg font-bold text-slate-900">{v.name}</h4>
                            <p className="text-xs text-slate-500 mb-2">{v.seats} • Plate: {v.plate}</p>
                            <p className="text-xs text-slate-600 mb-4">{v.highlights}</p>
                            <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                              <div>
                                <span className="text-xl font-extrabold text-[#162238]">{formatPGK(v.dailyRate)}</span>
                                <span className="text-xs text-slate-500"> / day (GST Incl.)</span>
                              </div>
                              {isSelected && <span className="text-xs font-bold text-[#9A7B3E]">Selected ✓</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-[#162238] text-sm flex items-center gap-1.5">
                          <Navigation className="w-4 h-4 text-[#9E2A2B]" /> Google Maps Precise Pickup & Route Preview
                        </h4>
                        <p className="text-xs text-slate-500">Verify your pickup landmark or capture your live GPS pin before booking.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={handleUseCurrentGPS} className="px-3 py-1.5 rounded-lg bg-[#162238] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#E5C98B]" /> Use My GPS Pin
                        </button>
                        <a href={googleMapsDirectionsUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-bold flex items-center gap-1 text-slate-700">
                          <ExternalLink className="w-3.5 h-3.5" /> Open in Google Maps
                        </a>
                      </div>
                    </div>
                    {gpsStatus && <p className="text-xs font-semibold text-emerald-700">{gpsStatus}</p>}
                    <div className="w-full h-64 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <iframe
                        title="Tunz Cars Google Maps Location"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        loading="lazy"
                        src={`https://maps.google.com/maps?q=${mapQueryLocation}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
                  <h3 className="text-lg font-bold text-[#162238] mb-1">2. {selectedCarService?.title}</h3>
                  <p className="text-xs text-slate-500 mb-4">Base Location: {selectedVehicle?.town || 'Kavieng'}, {selectedVehicle?.region || 'NGI'}</p>
                  <form onSubmit={handleCarSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">{isFlatTripService ? 'Pickup Date *' : 'Start Date *'}</label>
                        <input
                          type="date"
                          required
                          value={carForm.startDate}
                          onChange={e => {
                            const newStart = e.target.value;
                            setCarForm(prev => ({
                              ...prev,
                              startDate: newStart,
                              endDate: prev.endDate < newStart ? newStart : prev.endDate
                            }));
                          }}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                      {!isFlatTripService && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Return Date *</label>
                          <input
                            type="date"
                            required
                            min={carForm.startDate}
                            value={carForm.endDate}
                            onChange={e => setCarForm({ ...carForm, endDate: e.target.value })}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                          />
                        </div>
                      )}
                    </div>

                    {!isFlatTripService && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs font-bold text-[#162238] flex items-center justify-between">
                        <span>Selected Hire Duration:</span>
                        <span className="text-[#9E2A2B]">{rentalDays} {rentalDays === 1 ? 'Day' : 'Days'}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                      <input type="text" required value={carForm.clientName} onChange={e => setCarForm({ ...carForm, clientName: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Organization / Hospital / Business</label>
                      <input type="text" value={carForm.organization} onChange={e => setCarForm({ ...carForm, organization: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Phone / WhatsApp *</label>
                        <input type="text" required value={carForm.phone} onChange={e => setCarForm({ ...carForm, phone: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                      </div>
                      {selectedCarService?.requiresLicense && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Driver Licence # *</label>
                          <input type="text" required value={carForm.licenseNo} onChange={e => setCarForm({ ...carForm, licenseNo: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address (for Quote PDF)</label>
                      <input type="email" placeholder="client@example.com" value={carForm.email} onChange={e => setCarForm({ ...carForm, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Precise Pickup Landmark / Street *</label>
                      <input type="text" required value={carForm.pickupAddress} onChange={e => setCarForm({ ...carForm, pickupAddress: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">{isFlatTripService ? 'Drop-off Destination *' : 'Destination / Drop-off Point'}</label>
                      <input type="text" required={isFlatTripService} value={carForm.dropoffAddress} onChange={e => setCarForm({ ...carForm, dropoffAddress: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Google Maps Pin Link (Optional)</label>
                      <input type="url" value={carForm.googleMapsLink} onChange={e => setCarForm({ ...carForm, googleMapsLink: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">{isFlatTripService ? 'Parcel Description & Recipient *' : 'Additional Notes'}</label>
                      <input type="text" required={isFlatTripService} value={carForm.serviceNotes} onChange={e => setCarForm({ ...carForm, serviceNotes: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-1 text-xs">
                      {!isFlatTripService && (
                        <div className="flex justify-between text-slate-600">
                          <span>{selectedVehicle?.name} × {rentalDays} {rentalDays === 1 ? 'Day' : 'Days'}</span>
                          <span>{formatPGK(baseCarCost)}</span>
                        </div>
                      )}
                      {serviceExtraCost > 0 && (
                        <div className="flex justify-between text-slate-600">
                          <span>{selectedCarService?.title} {isFlatTripService ? '(Flat Trip)' : `(${rentalDays}d)`}</span>
                          <span>{formatPGK(serviceExtraCost)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-extrabold text-sm text-[#162238] pt-1 border-t border-slate-200">
                        <span>Estimated Total (GST Incl.)</span>
                        <span>{formatPGK(rentalTotal)}</span>
                      </div>
                    </div>

                    <button type="submit" className="w-full py-3 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white font-bold text-sm shadow transition">
                      Submit {selectedCarService?.title} ({rentalDays} {isFlatTripService ? 'Trip' : rentalDays === 1 ? 'Day' : 'Days'})
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-lg font-bold text-[#162238]">
                  1. Select {publicTab === 'organics' ? 'Tunz Organics Products & Packages' : 'Tech & Merch Products, Services & Sale Items'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCatalog.map((item) => {
                    const isSelected = selectedProduct?.id === item.id;
                    const hasSale = item.onSale && Number(item.salePrice) > 0;
                    const displayPrice = hasSale ? Number(item.salePrice) : Number(item.unitPrice);
                    return (
                      <div
                        key={item.id}
                        onClick={() => setOrderForm({ ...orderForm, itemId: item.id })}
                        className={`rounded-xl border-2 p-5 transition cursor-pointer bg-white ${
                          isSelected ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/20 shadow-md' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <ItemPhotoGallery images={item.images} alt={item.name} badge={hasSale ? 'ON SALE' : null} onOpenLightbox={setLightbox} />
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#9A7B3E]">
                            {item.division} • {item.itemType || 'Product'}
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {item.status} {item.itemType === 'Service' ? '' : `(${item.stock})`}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-1">{item.name}</h4>
                        <p className="text-xs text-slate-500 mb-3">{item.unit}</p>
                        <p className="text-xs text-slate-600 mb-4">{item.description}</p>
                        <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                          <div>
                            <span className="text-xl font-extrabold text-[#162238]">{formatPGK(displayPrice)}</span>
                            {hasSale && <span className="text-xs text-slate-400 line-through ml-2">{formatPGK(item.unitPrice)}</span>}
                            <span className="text-xs text-slate-500"> / unit (GST Incl.)</span>
                          </div>
                          {isSelected && <span className="text-xs font-bold text-[#9A7B3E]">Selected ✓</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
                <h3 className="text-lg font-bold text-[#162238] mb-4">2. Order / Service Request</h3>
                <form onSubmit={handleProductSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity *</label>
                    <input type="number" min="1" required value={orderForm.quantity} onChange={e => setOrderForm({ ...orderForm, quantity: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Name *</label>
                    <input type="text" required value={orderForm.clientName} onChange={e => setOrderForm({ ...orderForm, clientName: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Organization / Business Name</label>
                    <input type="text" value={orderForm.organization} onChange={e => setOrderForm({ ...orderForm, organization: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Phone / WhatsApp *</label>
                      <input type="text" required value={orderForm.phone} onChange={e => setOrderForm({ ...orderForm, phone: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Delivery Province</label>
                      <input type="text" value={orderForm.deliveryLocation} onChange={e => setOrderForm({ ...orderForm, deliveryLocation: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address (for Quote PDF)</label>
                    <input type="email" placeholder="client@example.com" value={orderForm.email} onChange={e => setOrderForm({ ...orderForm, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Custom Specs / Branding Notes</label>
                    <input type="text" value={orderForm.notes} onChange={e => setOrderForm({ ...orderForm, notes: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex justify-between font-extrabold text-sm text-[#162238]">
                    <span>Estimated Total (GST Incl.)</span>
                    <span>{formatPGK(orderTotal)}</span>
                  </div>
                  <button type="submit" className="w-full py-3 rounded-xl bg-[#162238] hover:bg-slate-800 text-white font-bold text-sm shadow transition">
                    Submit Order / Quote Request
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      )}

      {mode === 'admin' && (
        <main className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-3 print:hidden">
            {[
              { id: 'overview', label: 'Group Overview', icon: TrendingUp },
              { id: 'requests', label: `Client Requests (${pendingInquiriesCount})`, icon: Calendar },
              { id: 'proofs', label: `Payment Proofs (${pendingProofsCount})`, icon: Upload },
              { id: 'receipts', label: `Receipt Portal (${officialReceipts.length})`, icon: Receipt },
              { id: 'reports', label: 'Week / Balance / Tax Portal', icon: BarChart3 },
              { id: 'cars', label: 'Tunz Cars Fleet & Services', icon: Car },
              { id: 'catalog', label: 'Organics & Tech Catalog', icon: Package },
              { id: 'billing', label: 'Quotes & Invoices', icon: FileText },
              { id: 'payments', label: 'BSP Ledger', icon: CreditCard },
              { id: 'expenses', label: 'Expenses', icon: Fuel },
              { id: 'settings', label: 'Site & WhatsApp Settings', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                    adminTab === tab.id ? 'bg-[#162238] text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {tab.label}
                </button>
              );
            })}
          </div>

          {receiptBanner && (
            <div className="mb-6 bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm print:hidden">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-700 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold uppercase text-emerald-800">
                    Payment Verified & Added to Revenue — Receipt {receiptBanner.id}
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {receiptBanner.clientName} • {formatPGK(receiptBanner.totalAmount)} ({receiptBanner.division})
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(receiptBanner)}
                  className="px-3 py-1.5 rounded-lg bg-[#162238] text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> View / Print A4 Receipt
                </button>
                <a
                  href={`https://wa.me/${toDigitsPhone(receiptBanner.clientContact) || waNumber}?text=${encodeURIComponent(buildCustomerShareText(receiptBanner))}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => markReceiptSent(receiptBanner)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> Send via WhatsApp
                </a>
                <button type="button" onClick={() => setReceiptBanner(null)} className="p-1.5 rounded-lg bg-white text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {approvedQuoteBanner && (() => {
            const qDoc = approvedQuoteBanner.doc;
            const shareText = buildCustomerShareText(qDoc);
            const phoneDigits = toDigitsPhone(qDoc.clientContact);
            return (
              <div className="mb-6 bg-blue-50 border-2 border-[#162238] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-md print:hidden">
                <div className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-[#9E2A2B] shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold uppercase text-[#9E2A2B]">
                      Quote Approved & PDF Saved — {approvedQuoteBanner.fileName}
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      {qDoc.clientName} • {formatPGK(qDoc.totalAmount)} ({qDoc.division})
                    </div>
                    <div className="text-xs text-slate-600">
                      WhatsApp: {qDoc.clientContact || 'Not entered'} • Email: {qDoc.clientEmail || 'Not entered'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => generateAndSaveQuotePdf(qDoc, settings)}
                    className="px-3 py-1.5 rounded-lg bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Save PDF Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(qDoc)}
                    className="px-3 py-1.5 rounded-lg bg-[#162238] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" /> A4 Preview
                  </button>
                  <a
                    href={`https://wa.me/${phoneDigits || waNumber}?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Send to WhatsApp
                  </a>
                  <a
                    href={`mailto:${encodeURIComponent(qDoc.clientEmail || '')}?subject=${encodeURIComponent(`Quotation ${qDoc.id} — ${settings.companyName}`)}&body=${encodeURIComponent(shareText)}`}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Mail className="w-3.5 h-3.5" /> Send to Email
                  </a>
                  <button type="button" onClick={() => setApprovedQuoteBanner(null)} className="p-1.5 rounded-lg bg-white text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()}

          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Receipt Income Revenue</p>
                  <p className="text-2xl font-extrabold text-emerald-700 mt-1">{formatPGK(metrics.collected)}</p>
                  <p className="text-xs text-slate-400 mt-1">10% IRC GST: {formatPGK(metrics.gst)}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Unpaid Receivables</p>
                  <p className="text-2xl font-extrabold text-amber-600 mt-1">{formatPGK(metrics.receivables)}</p>
                  <p className="text-xs text-slate-400 mt-1">Pending Proofs: {pendingProofsCount}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Group Operating Costs</p>
                  <p className="text-2xl font-extrabold text-[#9E2A2B] mt-1">{formatPGK(metrics.exp)}</p>
                  <p className="text-xs text-slate-400 mt-1">Fuel, Service, Raw Materials</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Net Group Cashflow</p>
                  <p className="text-2xl font-extrabold text-[#162238] mt-1">{formatPGK(metrics.net)}</p>
                  <p className="text-xs text-slate-400 mt-1">Acc: {settings.accountNumber}</p>
                </div>
              </div>
            </div>
          )}

          {/* ADMINISTRATOR FINANCIAL & TAX REPORTING PORTAL */}
          {adminTab === 'reports' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 print:hidden">
                <div>
                  <h3 className="text-xl font-extrabold text-[#162238]">Financial & Tax Reporting Portal</h3>
                  <p className="text-xs text-slate-500">
                    Generate Week Ending Reports, Monthly Balance Sheets, and Yearly Tax Returns from verified receipt revenue & expenses.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'weekly', label: 'Week Ending Report' },
                    { id: 'balance_sheet', label: 'Monthly Balance Sheet' },
                    { id: 'tax_return', label: 'Yearly Tax Return' }
                  ].map(st => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setReportSubTab(st.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                        reportSubTab === st.id ? 'bg-[#9E2A2B] text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                </div>
              </div>

              {reportSubTab === 'weekly' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 print:hidden">
                    <div className="flex items-center gap-3">
                      <label className="text-xs font-bold text-[#162238]">Select Any Date in Week:</label>
                      <input
                        type="date"
                        value={reportWeekDate}
                        onChange={e => setReportWeekDate(e.target.value)}
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => exportCSV(`Week_Ending_${weeklyReport.end || 'Report'}.csv`, weeklyReport.weekIncome)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Week CSV
                    </button>
                  </div>

                  <div className="border-b-2 border-[#162238] pb-3 flex justify-between items-end">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A7B3E]">{settings.companyName} • TIN: {settings.tinNumber}</span>
                      <h4 className="text-lg font-extrabold text-[#162238]">Week Ending Financial Report</h4>
                    </div>
                    <div className="text-right text-xs font-bold text-slate-700">
                      Week Window: {weeklyReport.label}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                      <p className="text-[11px] font-bold uppercase text-emerald-800">Actual Weekly Revenue</p>
                      <p className="text-xl font-extrabold text-emerald-800 mt-1">{formatPGK(weeklyReport.grossIncome)}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-bold uppercase text-slate-600">Actual Weekly Expenses</p>
                      <p className="text-xl font-extrabold text-[#9E2A2B] mt-1">{formatPGK(weeklyReport.totalExp)}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-bold uppercase text-slate-600">10% PNG GST Portion</p>
                      <p className="text-xl font-extrabold text-[#162238] mt-1">{formatPGK(weeklyReport.gstIncluded)}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#162238] text-white">
                      <p className="text-[11px] font-bold uppercase text-[#E5C98B]">Actual Weekly Profit</p>
                      <p className="text-xl font-extrabold mt-1">{formatPGK(weeklyReport.netWeekly)}</p>
                    </div>
                  </div>

                  {/* WEEKLY TITHE (10% TO CHURCH) & SR ABEL'S FOUNDATION CHARITY (15%) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-amber-50/60 border-2 border-[#9A7B3E]/50 rounded-2xl p-4">
                    <div className="bg-white rounded-xl p-4 border border-[#9A7B3E]/40 shadow-sm">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A7B3E]">10% of Weekly Profit → Church</span>
                      <h5 className="text-base font-extrabold text-[#162238] mt-0.5">Weekly Tithe</h5>
                      <p className="text-2xl font-extrabold text-[#9A7B3E] mt-1">{formatPGK(weeklyReport.weeklyTithe10)}</p>
                      <p className="text-[11px] text-slate-500 mt-1">Allocated to Church from weekly profit ({formatPGK(weeklyReport.profitBase)}).</p>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-emerald-300 shadow-sm">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">15% of Weekly Profit → Livelihood Fund</span>
                      <h5 className="text-base font-extrabold text-[#162238] mt-0.5">Charity — Sr Abel's Foundation Fund</h5>
                      <p className="text-2xl font-extrabold text-emerald-700 mt-1">{formatPGK(weeklyReport.srAbelCharity15)}</p>
                      <p className="text-[11px] text-slate-500 mt-1">Put into Sr Abel's Foundation Fund to improve people's livelihood.</p>
                    </div>

                    <div className="bg-[#162238] text-white rounded-xl p-4 shadow-sm flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#E5C98B]">After 10% Tithe & 15% Charity</span>
                        <h5 className="text-base font-extrabold mt-0.5">Net Retained Balance</h5>
                        <p className="text-2xl font-extrabold text-white mt-1">{formatPGK(weeklyReport.retainedAfterTitheCharity)}</p>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1">Remaining weekly operating balance after Tithe & Foundation Charity.</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-sm font-bold text-[#162238] mb-2">Verified Receipts in Week ({weeklyReport.weekIncome.length})</h5>
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700">
                          <th className="p-2.5">Date</th>
                          <th className="p-2.5">Ref</th>
                          <th className="p-2.5">Division / Client</th>
                          <th className="p-2.5">Summary</th>
                          <th className="p-2.5 text-right">Amount (PGK)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {weeklyReport.weekIncome.length === 0 ? (
                          <tr><td colSpan="5" className="p-4 text-center text-slate-500">No verified receipts recorded in this week window.</td></tr>
                        ) : weeklyReport.weekIncome.map((r, i) => (
                          <tr key={`${r.id}-${i}`}>
                            <td className="p-2.5">{r.date}</td>
                            <td className="p-2.5 font-mono font-bold">{r.id}</td>
                            <td className="p-2.5 font-semibold">{r.division} — {r.clientName}</td>
                            <td className="p-2.5">{r.itemSummary}</td>
                            <td className="p-2.5 text-right font-bold text-emerald-700">{formatPGK(r.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {reportSubTab === 'balance_sheet' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 print:hidden">
                    <div className="flex items-center gap-3">
                      <label className="text-xs font-bold text-[#162238]">Select Balance Sheet Month:</label>
                      <input
                        type="month"
                        value={reportMonth}
                        onChange={e => setReportMonth(e.target.value)}
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold bg-white"
                      />
                    </div>
                  </div>

                  <div className="border-b-2 border-[#162238] pb-3 flex justify-between items-end">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A7B3E]">{settings.companyName} • IPA: {settings.ipaNumber}</span>
                      <h4 className="text-lg font-extrabold text-[#162238]">Monthly Statement of Financial Position (Balance Sheet)</h4>
                    </div>
                    <div className="text-right text-xs font-bold text-slate-700">
                      Reporting Month: {monthlyBalanceSheet.month}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="border border-slate-200 rounded-xl p-4 space-y-2.5 bg-slate-50/50">
                      <h5 className="font-extrabold text-sm text-[#162238] border-b border-slate-200 pb-1.5">ASSETS</h5>
                      <div className="flex justify-between">
                        <span>Cash & Verified Receipt Deposits ({monthlyBalanceSheet.month})</span>
                        <span className="font-bold">{formatPGK(monthlyBalanceSheet.cashReceipts)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Accounts Receivable (Unpaid Invoices)</span>
                        <span className="font-bold">{formatPGK(monthlyBalanceSheet.accountsReceivable)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Product Stock / Inventory Valuation</span>
                        <span className="font-bold">{formatPGK(monthlyBalanceSheet.inventoryValue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tunz Cars Fleet Asset Valuation ({vehicles.length} units)</span>
                        <span className="font-bold">{formatPGK(monthlyBalanceSheet.fleetBookValue)}</span>
                      </div>
                      <div className="flex justify-between font-extrabold text-sm text-[#162238] pt-2 border-t border-slate-300">
                        <span>TOTAL ASSETS</span>
                        <span>{formatPGK(monthlyBalanceSheet.totalAssets)}</span>
                      </div>
                    </div>

                    <div className="border border-slate-200 rounded-xl p-4 space-y-2.5 bg-slate-50/50">
                      <h5 className="font-extrabold text-sm text-[#162238] border-b border-slate-200 pb-1.5">LIABILITIES & EQUITY</h5>
                      <div className="flex justify-between">
                        <span>PNG IRC GST Payable (10% of Monthly Receipts)</span>
                        <span className="font-bold text-[#9E2A2B]">{formatPGK(monthlyBalanceSheet.gstPayable)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Monthly Operating Expenses & Payables</span>
                        <span className="font-bold text-[#9E2A2B]">{formatPGK(monthlyBalanceSheet.monthExpTotal)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-800 pt-1 border-t border-slate-200">
                        <span>Total Liabilities</span>
                        <span>{formatPGK(monthlyBalanceSheet.totalLiabilities)}</span>
                      </div>
                      <div className="flex justify-between font-extrabold text-sm text-emerald-800 pt-2 border-t border-slate-300">
                        <span>NET OWNER EQUITY</span>
                        <span>{formatPGK(monthlyBalanceSheet.totalEquity)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {reportSubTab === 'tax_return' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 print:hidden">
                    <div className="flex items-center gap-3">
                      <label className="text-xs font-bold text-[#162238]">Tax Assessment Year:</label>
                      <select
                        value={reportTaxYear}
                        onChange={e => setReportTaxYear(e.target.value)}
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold bg-white"
                      >
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                        <option value="2027">2027</option>
                      </select>
                    </div>
                  </div>

                  <div className="border-b-2 border-[#9E2A2B] pb-3 flex justify-between items-end">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#9E2A2B]">
                        PNG IRC TIN: {settings.tinNumber} • IPA: {settings.ipaNumber}
                      </span>
                      <h4 className="text-lg font-extrabold text-[#162238]">Annual Tax Return & GST Summary ({yearlyTaxReturn.year})</h4>
                    </div>
                    <div className="text-right text-xs font-bold text-slate-700">
                      Verified Receipts: {yearlyTaxReturn.receiptCount}
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-5 space-y-3 text-xs bg-slate-50/60">
                    <div className="flex justify-between">
                      <span>Gross Verified Receipt Turnover (GST Inclusive)</span>
                      <span className="font-extrabold text-sm text-[#162238]">{formatPGK(yearlyTaxReturn.grossTurnover)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Less: PNG Goods & Services Tax (10% GST)</span>
                      <span className="font-bold text-[#9E2A2B]">{formatPGK(yearlyTaxReturn.gstCollected10Pct)}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-slate-200 pt-2">
                      <span>Net Sales Revenue (Excluding 10% GST)</span>
                      <span>{formatPGK(yearlyTaxReturn.netSalesExclGst)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Less: Allowable Operating Expenses ({yearlyTaxReturn.year})</span>
                      <span className="font-bold text-[#9E2A2B]">{formatPGK(yearlyTaxReturn.allowableDeductions)}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-sm border-t border-slate-300 pt-2 text-[#162238]">
                      <span>Taxable Net Income</span>
                      <span>{formatPGK(yearlyTaxReturn.taxableNetProfit)}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-sm bg-[#162238] text-[#E5C98B] p-3 rounded-lg mt-2">
                      <span>Estimated Corporate Income Tax Provision (30% Reference)</span>
                      <span>{formatPGK(yearlyTaxReturn.estimatedCorporateTax30Pct)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {adminTab === 'receipts' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-[#162238] flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-emerald-700" /> Verified Official Receipts & Dispatch Portal
                  </h3>
                  <p className="text-xs text-slate-500">
                    Private Admin Registry — Verified receipt amounts automatically count toward income revenue ({formatPGK(metrics.collected)} total).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search Receipt #, Client, or Ref..."
                    value={receiptLookupInput}
                    onChange={e => setReceiptLookupInput(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold w-56"
                  />
                  <button
                    type="button"
                    onClick={() => setDocModal({ open: true, data: { type: 'Official Receipt', status: 'Paid in Full' } })}
                    className="px-4 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Generate Manual Receipt
                  </button>
                </div>
              </div>

              {matchedCustomerReceipts.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No verified receipts match your search yet. Verify a payment under <strong>Payment Proofs</strong> or generate one above.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-3">Receipt # / Division</th>
                        <th className="p-3">Customer & Contact</th>
                        <th className="p-3">Item / Duration</th>
                        <th className="p-3">Amount Paid (Revenue)</th>
                        <th className="p-3">Dispatch Status</th>
                        <th className="p-3 text-right">Generate & Send</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {matchedCustomerReceipts.map(rc => {
                        const custPhoneDigits = toDigitsPhone(rc.clientContact);
                        const shareText = buildCustomerShareText(rc);
                        const { qtyVal, unitLabel } = getDocQtyAndLabel(rc);
                        return (
                          <tr key={rc.id}>
                            <td className="p-3">
                              <div className="font-mono text-xs font-bold">{rc.id}</div>
                              <span className="text-[11px] font-bold text-[#9A7B3E]">{rc.division} • {rc.date}</span>
                            </td>
                            <td className="p-3">
                              <div className="font-bold">{rc.clientName}</div>
                              <div className="text-xs text-slate-500">{rc.clientContact}</div>
                            </td>
                            <td className="p-3 text-xs">
                              <div className="font-semibold">{rc.itemSummary}</div>
                              <div className="text-slate-600 font-bold">
                                {qtyVal} {unitLabel} @ {formatPGK(rc.unitRate)}
                                {rc.division === 'Tunz Cars' && rc.startDate && ` (${rc.startDate} → ${rc.endDate})`}
                              </div>
                            </td>
                            <td className="p-3 font-extrabold text-emerald-700">{formatPGK(rc.totalAmount)}</td>
                            <td className="p-3">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                rc.receiptSent ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {rc.receiptSent ? `Sent (${rc.sentAt || 'Done'})` : 'Ready to Send'}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex flex-wrap justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPreviewDoc(rc)}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#162238] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Printer className="w-3.5 h-3.5" /> A4 Receipt
                                </button>
                                <a
                                  href={`https://wa.me/${custPhoneDigits || waNumber}?text=${encodeURIComponent(shareText)}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={() => markReceiptSent(rc)}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Send className="w-3.5 h-3.5" /> WhatsApp
                                </a>
                                <a
                                  href={`mailto:?subject=${encodeURIComponent(`Official Receipt ${rc.id} — ${settings.companyName}`)}&body=${encodeURIComponent(shareText)}`}
                                  onClick={() => markReceiptSent(rc)}
                                  className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Mail className="w-3.5 h-3.5" /> Email
                                </a>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(shareText);
                                    markReceiptSent(rc);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Copy className="w-3.5 h-3.5" /> Copy
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirm({ col: 'documents', id: rc.id, name: `${rc.id} (${rc.clientName})` })}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1"
                                  title="Delete Receipt"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {adminTab === 'requests' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4">Incoming Bookings, Chauffeurs, Parcels & Wholesale Orders</h3>
              {inquiries.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No client requests submitted yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-3">Ref / Division</th>
                        <th className="p-3">Client / Organization</th>
                        <th className="p-3">Service / Duration</th>
                        <th className="p-3">Total (GST Incl.)</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {inquiries.map(inq => {
                        const isFlat = inq.pricingMode === 'flat_trip' || inq.unitLabel === 'Trip';
                        const daysCount = Math.max(1, Number(inq.qty || 1));
                        const lbl = inq.unitLabel || (inq.division === 'Tunz Cars' ? (isFlat ? 'Trip' : (daysCount === 1 ? 'Day' : 'Days')) : 'Units');
                        return (
                          <tr key={inq.id}>
                            <td className="p-3">
                              <div className="font-mono text-xs font-bold">{inq.id}</div>
                              <span className="text-[11px] font-bold text-[#9A7B3E]">{inq.division}</span>
                            </td>
                            <td className="p-3">
                              <div className="font-bold">{inq.clientName}</div>
                              <div className="text-xs text-slate-500">
                                {inq.organization ? `${inq.organization} • ` : ''}{inq.phone}
                              </div>
                              {inq.email && <div className="text-xs text-blue-700 font-medium">{inq.email}</div>}
                            </td>
                            <td className="p-3 text-xs">
                              <div className="font-bold">{inq.itemSummary} ({daysCount} {lbl})</div>
                              {inq.division === 'Tunz Cars' && inq.startDate && (
                                <div className="text-[#9E2A2B] font-semibold">Dates: {inq.startDate} to {inq.endDate}</div>
                              )}
                              <div className="text-slate-500">{inq.details}</div>
                            </td>
                            <td className="p-3 font-extrabold">{formatPGK(inq.totalAmount)}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                inq.status === 'Approved & Invoiced' || inq.status === 'Approved & Quoted'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : inq.status === 'Declined / Cancelled'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}>{inq.status}</span>
                            </td>
                            <td className="p-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {inq.status === 'Pending Approval' && (
                                  <>
                                    <button
                                      onClick={() => setApproveModal({ open: true, inquiry: inq })}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" /> Edit & Approve Quote
                                    </button>
                                    <button onClick={() => declineInquiry(inq)} className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold">
                                      Decline
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={() => setDeleteConfirm({ col: 'inquiries', id: inq.id, name: `${inq.id} (${inq.clientName})` })}
                                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {adminTab === 'proofs' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4">Customer Uploaded Payment Proofs & Bank References</h3>
              {paymentSubmissions.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No customer payment proofs uploaded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-3">Proof ID</th>
                        <th className="p-3">Payer</th>
                        <th className="p-3">Bank Ref</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Slip</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {paymentSubmissions.map(sub => (
                        <tr key={sub.id}>
                          <td className="p-3 font-mono text-xs font-bold">{sub.id}</td>
                          <td className="p-3 font-bold">{sub.payerName}</td>
                          <td className="p-3 font-mono text-xs">{sub.bankReference}</td>
                          <td className="p-3 font-extrabold text-emerald-700">{formatPGK(sub.amountPaid)}</td>
                          <td className="p-3">
                            {sub.receiptImage ? (
                              <button onClick={() => setProofViewer(sub)} className="px-2.5 py-1 rounded bg-slate-100 text-xs font-bold inline-flex items-center gap-1">
                                <Eye className="w-3.5 h-3.5" /> View Slip
                              </button>
                            ) : <span className="text-xs text-slate-400">None</span>}
                          </td>
                          <td className="p-3 flex gap-1.5">
                            {sub.status === 'Pending Verification' && (
                              <>
                                <button onClick={() => verifyPaymentSubmission(sub)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                                  Verify & Generate Receipt
                                </button>
                                <button onClick={() => declinePaymentSubmission(sub)} className="px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold">
                                  Decline
                                </button>
                              </>
                            )}
                            <button onClick={() => setDeleteConfirm({ col: 'payment_submissions', id: sub.id, name: sub.id })} className="p-1.5 rounded-lg bg-red-50 text-red-700">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {adminTab === 'cars' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                    <img src={settings.tcLogoUrl || DEFAULT_TC_LOGO} alt="Tunz Cars" className="w-11 h-11 rounded-lg object-contain border" />
                    <div>
                      <h3 className="font-bold text-slate-900">Tunz Cars — PNG Fleet Registry, Photos, Regions & Rates</h3>
                      <p className="text-xs text-slate-500">Click Edit / Photos on any vehicle (or Add Vehicle) to upload multiple photos.</p>
                    </div>
                  </div>
                  <button onClick={() => setVehModal({ open: true, data: null })} className="px-4 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold flex items-center gap-1.5">
                    <Plus className="w-4 h-4" /> Add Vehicle
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-3">Photos</th>
                        <th className="p-3">ID / Plate</th>
                        <th className="p-3">Vehicle</th>
                        <th className="p-3">PNG Region & Town</th>
                        <th className="p-3">Daily Rate</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {vehicles.map(v => {
                        const imgs = Array.isArray(v.images) ? v.images : [];
                        return (
                          <tr key={v.id}>
                            <td className="p-3">
                              <div className="flex items-center gap-1.5">
                                {imgs[0] ? (
                                  <img src={imgs[0]} alt={v.name} className="w-12 h-10 rounded object-cover border" />
                                ) : (
                                  <div className="w-12 h-10 rounded bg-slate-100 border flex items-center justify-center text-slate-400"><Camera className="w-4 h-4" /></div>
                                )}
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${imgs.length >= 3 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                  {imgs.length} photo(s)
                                </span>
                              </div>
                            </td>
                            <td className="p-3 font-mono text-xs font-bold">{v.id} ({v.plate})</td>
                            <td className="p-3">
                              <div className="font-bold">{v.name}</div>
                              <div className="text-xs text-slate-500">{v.seats}</div>
                            </td>
                            <td className="p-3 text-xs">
                              <div className="font-bold text-[#9A7B3E]">{v.town || 'Kavieng'}</div>
                              <div className="text-slate-500">{v.region || 'New Guinea Islands (NGI)'}</div>
                            </td>
                            <td className="p-3 font-extrabold text-[#162238]">{formatPGK(v.dailyRate)}</td>
                            <td className="p-3"><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100">{v.status}</span></td>
                            <td className="p-3 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => setVehModal({ open: true, data: v })}
                                className="px-3 py-1.5 rounded-lg bg-[#162238] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1"
                              >
                                <Camera className="w-3.5 h-3.5 text-[#E5C98B]" /> Edit / Photos
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirm({ col: 'vehicles', id: v.id, name: v.name })}
                                className="p-1.5 rounded-lg bg-red-50 text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900">Tunz Cars — Additional Service Modes</h3>
                    <p className="text-xs text-slate-500">Manage Hire, Chauffeur, Parcel Delivery, or custom services.</p>
                  </div>
                  <button onClick={() => setSrvModal({ open: true, data: null })} className="px-4 py-2 rounded-lg bg-[#9A7B3E] text-white text-xs font-bold flex items-center gap-1.5">
                    <Plus className="w-4 h-4" /> Add Transport Service
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-3">Service Title</th>
                        <th className="p-3">Pricing Rule</th>
                        <th className="p-3">Rate</th>
                        <th className="p-3 text-right">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {carServices.map(s => (
                        <tr key={s.id}>
                          <td className="p-3 font-bold">{s.title}</td>
                          <td className="p-3 text-xs">{s.pricingMode === 'flat_trip' ? 'Flat Trip' : 'Daily Rate + Surcharge'}</td>
                          <td className="p-3 font-extrabold">{formatPGK(s.rate)}</td>
                          <td className="p-3 text-right space-x-2">
                            <button onClick={() => setSrvModal({ open: true, data: s })} className="p-1.5 rounded bg-blue-50 text-blue-700"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => setDeleteConfirm({ col: 'car_services', id: s.id, name: s.title })} className="p-1.5 rounded bg-red-50 text-red-700"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {adminTab === 'catalog' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-slate-900">Tunz Organics & Tech/Merch — Products, Services, Photos & Sale Pricing</h3>
                  <p className="text-xs text-slate-500">Click Add Product or Service (or Edit / Photos) to upload photos and set ON SALE prices.</p>
                </div>
                <button onClick={() => setCatModal({ open: true, data: null })} className="px-4 py-2 rounded-lg bg-[#9A7B3E] text-white text-xs font-bold flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add Product or Service
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="p-3">Photos</th>
                      <th className="p-3">SKU / Division</th>
                      <th className="p-3">Product / Service Name</th>
                      <th className="p-3">Price / Sale</th>
                      <th className="p-3">Stock / Status</th>
                      <th className="p-3 text-right">Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {catalog.map(c => {
                      const imgs = Array.isArray(c.images) ? c.images : [];
                      const hasSale = c.onSale && Number(c.salePrice) > 0;
                      return (
                        <tr key={c.id}>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5">
                              {imgs[0] ? (
                                <img src={imgs[0]} alt={c.name} className="w-12 h-10 rounded object-cover border" />
                              ) : (
                                <div className="w-12 h-10 rounded bg-slate-100 border flex items-center justify-center text-slate-400"><Camera className="w-4 h-4" /></div>
                              )}
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                {imgs.length} photo(s)
                              </span>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="font-mono text-xs font-bold">{c.id}</div>
                            <span className="text-[11px] font-bold text-[#9A7B3E]">{c.division} • {c.itemType || 'Product'}</span>
                          </td>
                          <td className="p-3">
                            <div className="font-bold">{c.name}</div>
                            <div className="text-xs text-slate-500">{c.unit}</div>
                          </td>
                          <td className="p-3">
                            {hasSale ? (
                              <div>
                                <span className="font-extrabold text-[#9E2A2B]">{formatPGK(c.salePrice)}</span>
                                <span className="text-[10px] font-bold uppercase bg-[#9E2A2B] text-white px-1.5 py-0.5 rounded ml-1.5">SALE</span>
                                <div className="text-xs text-slate-400 line-through">{formatPGK(c.unitPrice)}</div>
                              </div>
                            ) : (
                              <span className="font-extrabold">{formatPGK(c.unitPrice)}</span>
                            )}
                          </td>
                          <td className="p-3 text-xs font-bold">{c.itemType === 'Service' ? c.status : `${c.stock} (${c.status})`}</td>
                          <td className="p-3 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => setCatModal({ open: true, data: c })}
                              className="px-3 py-1.5 rounded-lg bg-[#162238] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1"
                            >
                              <Camera className="w-3.5 h-3.5 text-[#E5C98B]" /> Edit / Photos
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirm({ col: 'catalog', id: c.id, name: c.name })}
                              className="p-1.5 rounded-lg bg-red-50 text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminTab === 'billing' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div>
                  <h3 className="font-bold text-slate-900">Group Quotations, Proforma Invoices & Official Receipts</h3>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => exportCSV('Tunz_Accessories_Billing.csv', documents)} className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                  <button onClick={() => setDocModal({ open: true, data: null })} className="px-4 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-bold flex items-center gap-1.5">
                    <Plus className="w-4 h-4" /> New Quote / Invoice
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="p-3">Doc # / Division</th>
                      <th className="p-3">Client</th>
                      <th className="p-3">Description & Days/Qty</th>
                      <th className="p-3">Total (PGK)</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">A4 Print / Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {documents.map(d => {
                      const { qtyVal, unitLabel } = getDocQtyAndLabel(d);
                      return (
                        <tr key={d.id}>
                          <td className="p-3">
                            <div className="font-mono text-xs font-bold">{d.id}</div>
                            <span className="text-[11px] font-bold text-[#9A7B3E]">{d.division} • {d.type}</span>
                          </td>
                          <td className="p-3 font-bold">{d.clientName}</td>
                          <td className="p-3 text-xs">
                            <div className="font-semibold">{d.itemSummary}</div>
                            <div className="text-slate-600 font-bold">
                              {qtyVal} {unitLabel} @ {formatPGK(d.unitRate)}
                              {d.division === 'Tunz Cars' && d.startDate && ` (${d.startDate} → ${d.endDate})`}
                            </div>
                          </td>
                          <td className="p-3 font-extrabold">
                            <div>{formatPGK(getDocGrandTotal(d))}</div>
                            {Array.isArray(d.extraItems) && d.extraItems.length > 0 && (
                              <div className="text-[11px] font-bold text-[#9A7B3E]">+{d.extraItems.length} bank item(s)</div>
                            )}
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              d.status === 'Paid in Full' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>{d.status}</span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex flex-wrap justify-end items-center gap-1.5">
                              <button
                                onClick={() => generateAndSaveQuotePdf(d, settings)}
                                className="px-2.5 py-1.5 rounded bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-bold inline-flex items-center gap-1"
                                title="Save PDF File"
                              >
                                <Download className="w-3.5 h-3.5" /> PDF
                              </button>
                              <button onClick={() => setPreviewDoc(d)} className="px-2.5 py-1.5 rounded bg-[#162238] text-white text-xs font-bold inline-flex items-center gap-1">
                                <Printer className="w-3.5 h-3.5" /> A4 View
                              </button>
                              <a
                                href={`https://wa.me/${toDigitsPhone(d.clientContact) || waNumber}?text=${encodeURIComponent(buildCustomerShareText(d))}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                                title="Send via WhatsApp"
                              >
                                <Send className="w-3.5 h-3.5" /> WA
                              </a>
                              <a
                                href={`mailto:${encodeURIComponent(d.clientEmail || '')}?subject=${encodeURIComponent(`${d.type} ${d.id} — ${settings.companyName}`)}&body=${encodeURIComponent(buildCustomerShareText(d))}`}
                                className="px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1"
                                title="Send via Email"
                              >
                                <Mail className="w-3.5 h-3.5" /> Email
                              </a>
                              <button onClick={() => setDocModal({ open: true, data: d })} className="p-1.5 rounded bg-slate-100 text-slate-700" title="Edit">
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => setDeleteConfirm({ col: 'documents', id: d.id, name: d.id })} className="p-1.5 rounded bg-red-50 text-red-700" title="Delete">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminTab === 'payments' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900">Group Payments Ledger</h3>
                <button onClick={() => setPayModal(true)} className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Record Manual Payment
                </button>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Ref</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Doc</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {payments.map(p => (
                    <tr key={p.id}>
                      <td className="p-3 font-mono text-xs font-bold">{p.id}</td>
                      <td className="p-3 text-xs">{p.date}</td>
                      <td className="p-3 text-xs">{p.docId}</td>
                      <td className="p-3 text-xs">{p.method} ({p.reference})</td>
                      <td className="p-3 font-bold text-emerald-700">{formatPGK(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {adminTab === 'expenses' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900">Group Operating Expenses</h3>
                <button onClick={() => setExpModal(true)} className="px-4 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Log Expense
                </button>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Division</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Notes</th>
                    <th className="p-3">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {expenses.map(ex => (
                    <tr key={ex.id}>
                      <td className="p-3 text-xs">{ex.date}</td>
                      <td className="p-3 text-xs font-bold text-[#9A7B3E]">{ex.division}</td>
                      <td className="p-3 text-xs">{ex.category}</td>
                      <td className="p-3 text-xs">{ex.notes}</td>
                      <td className="p-3 font-bold text-[#9E2A2B]">{formatPGK(ex.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {adminTab === 'settings' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm max-w-4xl">
              <h3 className="text-lg font-extrabold text-[#162238] mb-4">Site, Official WhatsApp, Logos & Banking Settings</h3>
              {settingsSavedBanner && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold">
                  Settings saved live!
                </div>
              )}
              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Display Phone *</label>
                    <input type="text" required value={settings.phoneDisplay} onChange={e => setSettings({ ...settings, phoneDisplay: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">WhatsApp Digits *</label>
                    <input type="text" required value={settings.whatsappNumber} onChange={e => setSettings({ ...settings, whatsappNumber: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm font-mono" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email *</label>
                    <input type="email" required value={settings.email} onChange={e => setSettings({ ...settings, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-3.5 rounded-xl border flex items-center gap-4">
                    <img src={settings.taLogoUrl || DEFAULT_TA_LOGO} alt="TA Logo" className="w-16 h-16 object-contain border rounded-lg p-1 bg-white" />
                    <label className="px-3 py-1.5 rounded-lg bg-[#162238] text-white text-xs font-bold cursor-pointer">
                      Upload Tunz Accessories Logo
                      <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await compressImageFile(f, 450, 0.85);
                        setSettings(prev => ({ ...prev, taLogoUrl: url }));
                      }} />
                    </label>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border flex items-center gap-4">
                    <img src={settings.tcLogoUrl || DEFAULT_TC_LOGO} alt="TC Logo" className="w-16 h-16 object-contain border rounded-lg p-1 bg-white" />
                    <label className="px-3 py-1.5 rounded-lg bg-[#9A7B3E] text-white text-xs font-bold cursor-pointer">
                      Upload Tunz Cars Logo
                      <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await compressImageFile(f, 450, 0.85);
                        setSettings(prev => ({ ...prev, tcLogoUrl: url }));
                      }} />
                    </label>
                  </div>
                </div>

                <button type="submit" className="px-6 py-3 rounded-xl bg-emerald-700 text-white font-bold text-sm">
                  Save All Settings Live
                </button>
              </form>
            </div>
          )}
        </main>
      )}

      {lightbox && <LightboxModal images={lightbox.images} title={lightbox.title} startIndex={lightbox.startIndex} onClose={() => setLightbox(null)} />}

      {proofViewer && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Receipt Slip ({proofViewer.id})</h3>
              <button onClick={() => setProofViewer(null)} className="p-1.5 rounded-lg bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            <img src={proofViewer.receiptImage} alt="Receipt" className="w-full max-h-[60vh] object-contain rounded-lg border" />
            <div className="flex justify-end gap-2">
              {proofViewer.status === 'Pending Verification' && (
                <button onClick={() => { verifyPaymentSubmission(proofViewer); setProofViewer(null); }} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                  Verify & Generate Receipt
                </button>
              )}
              <button onClick={() => setProofViewer(null)} className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-bold">Close</button>
            </div>
          </div>
        </div>
      )}

      {showPinModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <form onSubmit={handlePinUnlock} className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold text-[#162238] mb-1">{settings.companyName} Owner Login</h3>
            <p className="text-xs text-slate-500 mb-4">Enter Owner PIN to unlock Admin.</p>
            <input type="password" autoFocus placeholder="PIN" value={pinInput} onChange={e => setPinInput(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 text-center text-lg font-bold tracking-widest mb-2" />
            {pinError && <p className="text-xs text-red-600 mb-2">{pinError}</p>}
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => setShowPinModal(false)} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
              <button type="submit" className="flex-1 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold">Unlock Suite</button>
            </div>
          </form>
        </div>
      )}

      {vehModal.open && <VehicleModal initial={vehModal.data} onClose={() => setVehModal({ open: false, data: null })} onSave={saveVehicle} />}
      {srvModal.open && <CarServiceModal initial={srvModal.data} onClose={() => setSrvModal({ open: false, data: null })} onSave={saveCarService} />}
      {catModal.open && <CatalogModal initial={catModal.data} onClose={() => setCatModal({ open: false, data: null })} onSave={saveCatalogItem} />}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold text-red-700 mb-2">Confirm Deletion</h3>
            <p className="text-sm text-slate-600 mb-4">Remove <strong>{deleteConfirm.name}</strong> permanently?</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
              <button
                onClick={async () => {
                  if (deleteConfirm.col === 'vehicles') setVehicles(p => p.filter(x => x.id !== deleteConfirm.id));
                  if (deleteConfirm.col === 'car_services') setCarServices(p => p.filter(x => x.id !== deleteConfirm.id));
                  if (deleteConfirm.col === 'catalog') setCatalog(p => p.filter(x => x.id !== deleteConfirm.id));
                  if (deleteConfirm.col === 'inquiries') setInquiries(p => p.filter(x => x.id !== deleteConfirm.id));
                  if (deleteConfirm.col === 'payment_submissions') setPaymentSubmissions(p => p.filter(x => x.id !== deleteConfirm.id));
                  if (deleteConfirm.col === 'documents') {
                    setDocuments(p => p.filter(x => x.id !== deleteConfirm.id));
                    const linkedPays = payments.filter(pay => pay.docId === deleteConfirm.id);
                    if (linkedPays.length > 0) {
                      setPayments(p => p.filter(pay => pay.docId !== deleteConfirm.id));
                      for (const lp of linkedPays) {
                        await deleteCloud('payments', lp.id);
                      }
                    }
                    if (receiptBanner?.id === deleteConfirm.id) setReceiptBanner(null);
                  }
                  await deleteCloud(deleteConfirm.col, deleteConfirm.id);
                  setDeleteConfirm(null);
                }}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white text-xs font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {docModal.open && <DocumentModal initial={docModal.data} vehicles={vehicles} catalog={catalog} onClose={() => setDocModal({ open: false, data: null })} onSave={saveDocument} />}
      {approveModal.open && approveModal.inquiry && (
        <ApproveRequestModal
          inquiry={approveModal.inquiry}
          onClose={() => setApproveModal({ open: false, inquiry: null })}
          onApproveAndSavePdf={confirmEditAndApproveInquiry}
        />
      )}
      {payModal && <PaymentModal documents={documents} onClose={() => setPayModal(false)} onSave={logPayment} />}
      {expModal && <ExpenseModal onClose={() => setExpModal(false)} onSave={logExpense} />}

      {previewDoc && (() => {
        const { qtyVal, unitLabel } = getDocQtyAndLabel(previewDoc);
        const isCars = previewDoc.division === 'Tunz Cars';
        return (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-xl max-w-3xl w-full p-8 shadow-2xl my-8">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200 print:hidden">
                <span className="text-xs font-bold uppercase text-slate-500">Corporate A4 {previewDoc.type} Preview</span>
                <div className="flex gap-2">
                  <button onClick={() => generateAndSaveQuotePdf(previewDoc, settings)} className="px-4 py-1.5 rounded-lg bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-bold flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5" /> Save PDF File
                  </button>
                  <button onClick={() => window.print()} className="px-4 py-1.5 rounded-lg bg-[#162238] text-white text-xs font-bold flex items-center gap-1.5">
                    <Printer className="w-3.5 h-3.5" /> Print A4
                  </button>
                  <button onClick={() => setPreviewDoc(null)} className="p-1.5 rounded-lg bg-slate-100"><X className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="space-y-6 text-slate-900">
                <div className="flex justify-between items-start border-b-2 border-[#9E2A2B] pb-4 gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={isCars ? (settings.tcLogoUrl || DEFAULT_TC_LOGO) : (settings.taLogoUrl || DEFAULT_TA_LOGO)}
                      alt="Brand Logo"
                      className="h-20 w-auto object-contain shrink-0"
                    />
                    <div>
                      <h2 className="text-2xl font-extrabold text-[#162238] uppercase">
                        {isCars ? 'TUNZ CARS' : settings.companyName}
                      </h2>
                      <p className="text-xs font-bold text-[#9A7B3E]">
                        {isCars ? `A Subsidiary of ${settings.companyName}` : `Operating Division: ${previewDoc.division}`}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">Phone / WhatsApp: {settings.phoneDisplay} • Email: {settings.email}</p>
                      <p className="text-xs text-slate-600">IPA Reg #: {settings.ipaNumber} • IRC TIN: {settings.tinNumber}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <h3 className="text-xl font-extrabold uppercase text-[#162238]">{previewDoc.type}</h3>
                    <p className="font-mono text-xs font-bold text-[#9E2A2B]">{previewDoc.id}</p>
                    <p className="text-xs text-slate-600 mt-1">Date: {previewDoc.date}</p>
                    <p className="text-xs font-bold text-emerald-700 mt-0.5">Status: {previewDoc.status}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs flex flex-wrap justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-bold uppercase text-[#9A7B3E]">Client / Organization:</p>
                    <p className="text-sm font-bold">{previewDoc.clientName}</p>
                    <p className="text-slate-600">
                      Contact: {previewDoc.clientContact}
                      {previewDoc.clientEmail ? ` • Email: ${previewDoc.clientEmail}` : ''}
                    </p>
                  </div>
                  {isCars && previewDoc.startDate && (
                    <div className="space-y-1 text-right">
                      <p className="font-bold uppercase text-[#9A7B3E]">Hire / Service Period:</p>
                      <p className="text-sm font-bold text-[#162238]">
                        {previewDoc.startDate} to {previewDoc.endDate || previewDoc.startDate}
                      </p>
                      <p className="text-xs font-extrabold text-[#9E2A2B]">
                        Duration: {qtyVal} {unitLabel}
                      </p>
                    </div>
                  )}
                </div>

                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#162238] text-white">
                      <th className="p-2.5">Description</th>
                      <th className="p-2.5 text-center">Duration / Qty ({unitLabel})</th>
                      <th className="p-2.5 text-right">Rate per {qtyVal === 1 && unitLabel === 'Days' ? 'Day' : unitLabel.replace(/s$/, '')} (PGK)</th>
                      <th className="p-2.5 text-right">Total (PGK)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {getDocLineItems(previewDoc).map((lineItem, idx) => (
                      <tr key={lineItem.id || idx}>
                        <td className="p-3">
                          <div className="font-bold">{lineItem.name}</div>
                          {idx === 0 && isCars && previewDoc.startDate && (
                            <div className="text-slate-700 font-semibold mt-0.5">
                              Schedule: {previewDoc.startDate} to {previewDoc.endDate || previewDoc.startDate} ({qtyVal} {unitLabel})
                            </div>
                          )}
                          {idx === 0 && previewDoc.notes && (
                            <div className="text-slate-500 mt-0.5">{previewDoc.notes}</div>
                          )}
                        </td>
                        <td className="p-3 text-center font-extrabold text-sm">{lineItem.qty} {lineItem.unitLabel}</td>
                        <td className="p-3 text-right">{formatPGK(lineItem.unitRate)}</td>
                        <td className="p-3 text-right font-bold">{formatPGK(lineItem.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-between items-start gap-6">
                  <div className="bg-slate-50 p-3.5 rounded-lg border-l-4 border-[#9E2A2B] text-xs space-y-1 flex-1">
                    <p className="font-bold text-[#9E2A2B]">OFFICIAL BANKING DETAILS</p>
                    <p><strong>Account Name:</strong> {settings.accountName}</p>
                    <p><strong>Bank & Acc #:</strong> {settings.bankName} — {settings.accountNumber}</p>
                    {previewDoc.type === 'Official Receipt' && (
                      <p className="pt-1 font-semibold text-slate-800">Amount in Words: {numberToWordsPGK(previewDoc.totalAmount)}</p>
                    )}
                  </div>
                  <div className="w-60 text-xs space-y-1.5">
                    {(() => {
                      const grandTot = getDocGrandTotal(previewDoc);
                      return (
                        <>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Subtotal (Excl. GST):</span>
                            <span>{formatPGK(grandTot / 1.1)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">PNG GST (10%):</span>
                            <span>{formatPGK(grandTot - grandTot / 1.1)}</span>
                          </div>
                          <div className="flex justify-between font-extrabold text-sm bg-[#162238] text-white p-2 rounded">
                            <span>TOTAL (PGK):</span>
                            <span>{formatPGK(grandTot)}</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function LightboxModal({ images = [], title = '', startIndex = 0, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  if (!images.length) return null;
  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl p-4 max-w-3xl w-full shadow-2xl space-y-3" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">Photo {idx + 1} of {images.length}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"><X className="w-4 h-4" /></button>
        </div>
        <div className="relative bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center h-[55vh]">
          <img src={images[idx]} alt={title} className="max-h-full max-w-full object-contain" />
          {images.length > 1 && (
            <>
              <button type="button" onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button type="button" onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow">
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function MultiPhotoUploader({ images = [], onChange, minRecommended = 0, label = 'Photos' }) {
  const [processing, setProcessing] = useState(false);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setProcessing(true);
    try {
      const remainingSlots = Math.max(0, 6 - images.length);
      const batch = files.slice(0, remainingSlots);
      const compressedList = await Promise.all(batch.map(f => compressImageFile(f, 720, 0.72)));
      onChange([...images, ...compressedList]);
    } catch (err) {
      console.error('Photo upload error:', err);
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[#162238] flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5 text-[#9A7B3E]" /> {label} ({images.length} / 6 uploaded)
        </label>
        {minRecommended > 0 && (
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
            images.length >= minRecommended ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}>
            {images.length >= minRecommended ? `${images.length} Photos Ready ✓` : `Add at least ${minRecommended} photos`}
          </span>
        )}
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {images.map((src, idx) => (
            <div key={idx} className="relative rounded-lg overflow-hidden border border-slate-300 bg-white aspect-square">
              <img src={src} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute bottom-0 inset-x-0 bg-[#162238]/85 text-[#E5C98B] text-[9px] font-bold text-center py-0.5">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => onChange(images.filter((_, i) => i !== idx))}
                className="absolute top-1 right-1 w-5 h-5 rounded bg-red-600 text-white flex items-center justify-center shadow"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length < 6 && (
        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-[#9A7B3E] rounded-lg p-3 cursor-pointer bg-white transition">
          <Upload className="w-4 h-4 text-[#9A7B3E]" />
          <span className="text-xs font-bold text-slate-700">
            {processing ? 'Compressing & attaching photos...' : 'Choose Photos from Device (Select 3+ photos for vehicle)'}
          </span>
          <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
        </label>
      )}
    </div>
  );
}

function VehicleModal({ initial, onClose, onSave }) {
  const defaultRegion = initial?.region || 'New Guinea Islands (NGI)';
  const [form, setForm] = useState(
    initial
      ? { ...initial, images: Array.isArray(initial.images) ? initial.images : [] }
      : {
          name: '',
          plate: '',
          category: 'SUV / AWD',
          seats: '5 Seats • Auto',
          region: 'New Guinea Islands (NGI)',
          town: 'Kavieng',
          dailyRate: 250,
          status: 'Available',
          odometer: 0,
          nextServiceKm: 5000,
          images: [],
          highlights: ''
        }
  );
  const townsForSelectedRegion = PNG_REGIONS_AND_TOWNS[form.region] || PNG_REGIONS_AND_TOWNS[defaultRegion];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="bg-white rounded-2xl p-6 max-w-xl w-full space-y-3 shadow-xl my-8">
        <h3 className="text-lg font-bold text-[#162238]">{initial ? 'Edit Fleet Vehicle, Photos & Location' : 'Add Fleet Vehicle, Photos & Location'}</h3>

        <MultiPhotoUploader
          images={form.images}
          onChange={(imgs) => setForm({ ...form, images: imgs })}
          minRecommended={3}
          label="Vehicle Photos (Upload at least 3 photos)"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Vehicle Name *</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Plate # *</label>
            <input required value={form.plate} onChange={e => setForm({ ...form, plate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div>
            <label className="block text-xs font-bold text-[#162238] mb-1">PNG Region *</label>
            <select
              value={form.region}
              onChange={(e) => {
                const newRegion = e.target.value;
                const firstTown = (PNG_REGIONS_AND_TOWNS[newRegion] || ['Kavieng'])[0];
                setForm({ ...form, region: newRegion, town: firstTown });
              }}
              className="w-full border rounded-lg px-2.5 py-2 text-xs font-semibold bg-white"
            >
              {Object.keys(PNG_REGIONS_AND_TOWNS).map(reg => <option key={reg} value={reg}>{reg}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#162238] mb-1">Town / Center *</label>
            <select value={form.town} onChange={(e) => setForm({ ...form, town: e.target.value })} className="w-full border rounded-lg px-2.5 py-2 text-xs font-semibold bg-white">
              {townsForSelectedRegion.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Daily Rate (PGK)</label>
            <input type="number" required value={form.dailyRate} onChange={e => setForm({ ...form, dailyRate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Odometer (km)</label>
            <input type="number" value={form.odometer} onChange={e => setForm({ ...form, odometer: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option>Available</option>
              <option>On Hire</option>
              <option>Maintenance</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Highlights / Specs</label>
          <input value={form.highlights} onChange={e => setForm({ ...form, highlights: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold">Save Vehicle & Photos</button>
        </div>
      </form>
    </div>
  );
}

function CarServiceModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial || { title: '', pricingMode: 'flat_trip', rate: 100, badge: 'Airport Transfer', description: '', requiresLicense: false, active: true }
  );
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="bg-white rounded-2xl p-6 max-w-md w-full space-y-3 shadow-xl">
        <h3 className="text-lg font-bold text-[#162238]">{initial ? 'Edit Transport Service' : 'Add Tunz Cars Service Mode'}</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">Service Name *</label>
          <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Pricing Rule</label>
            <select value={form.pricingMode} onChange={e => setForm({ ...form, pricingMode: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-xs font-semibold">
              <option value="flat_trip">Flat Trip Rate (One-Off)</option>
              <option value="per_day">Vehicle Daily Rate + Surcharge/Day</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Rate / Surcharge (PGK)</label>
            <input type="number" required value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm font-bold" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Customer Description</label>
          <input required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2 rounded-lg bg-[#9A7B3E] text-white text-xs font-bold">Save Service</button>
        </div>
      </form>
    </div>
  );
}

function CatalogModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial
      ? { ...initial, images: Array.isArray(initial.images) ? initial.images : [], salePrice: initial.salePrice || 0, onSale: Boolean(initial.onSale) }
      : { division: 'Tech & Merch', itemType: 'Product', name: '', unit: 'Per Unit', unitPrice: 100, salePrice: 0, onSale: false, stock: 20, status: 'In Stock', images: [], description: '' }
  );
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="bg-white rounded-2xl p-6 max-w-xl w-full space-y-3 shadow-xl my-8">
        <h3 className="text-lg font-bold text-[#162238]">{initial ? 'Edit Product / Service & Photos' : 'Add Product, Service or Sale Item'}</h3>

        <MultiPhotoUploader
          images={form.images}
          onChange={(imgs) => setForm({ ...form, images: imgs })}
          minRecommended={1}
          label="Product / Merch / Organic Photos"
        />

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Division</label>
            <select value={form.division} onChange={e => setForm({ ...form, division: e.target.value })} className="w-full border rounded-lg px-2.5 py-2 text-xs font-semibold">
              <option>Tunz Organics</option>
              <option>Tech & Merch</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Item Type</label>
            <select value={form.itemType} onChange={e => setForm({ ...form, itemType: e.target.value })} className="w-full border rounded-lg px-2.5 py-2 text-xs font-semibold">
              <option value="Product">Product</option>
              <option value="Service">Service</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Regular Price (PGK) *</label>
            <input type="number" required value={form.unitPrice} onChange={e => setForm({ ...form, unitPrice: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm font-bold" />
          </div>
        </div>

        <div className="bg-amber-50/80 border border-amber-200 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs font-bold text-[#9E2A2B] cursor-pointer">
            <input type="checkbox" checked={form.onSale} onChange={e => setForm({ ...form, onSale: e.target.checked })} />
            Mark Item ON SALE (Promotional Price)
          </label>
          {form.onSale && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Sale Price (PGK):</span>
              <input type="number" required={form.onSale} value={form.salePrice} onChange={e => setForm({ ...form, salePrice: e.target.value })} className="w-28 border border-amber-400 rounded-lg px-2.5 py-1 text-sm font-extrabold text-[#9E2A2B] bg-white" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Product or Service Name *</label>
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Unit Label</label>
            <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Stock Qty</label>
            <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border rounded-lg px-2.5 py-2 text-xs font-semibold">
              <option>In Stock</option>
              <option>Available</option>
              <option>Made to Order</option>
              <option>Out of Stock</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Description</label>
          <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2 rounded-lg bg-[#9A7B3E] text-white text-xs font-bold">Save Item & Photos</button>
        </div>
      </form>
    </div>
  );
}

function DocumentModal({ initial, vehicles, catalog = [], onClose, onSave }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    division: 'Tunz Cars',
    type: 'Quotation',
    status: 'Sent',
    date: today,
    clientName: '',
    clientContact: '',
    clientEmail: '',
    itemSummary: vehicles[0]?.name || '',
    startDate: today,
    endDate: today,
    qty: 1,
    unitLabel: 'Days',
    unitRate: vehicles[0]?.dailyRate || 250,
    extraItems: [],
    notes: '10% PNG GST Inclusive',
    ...(initial || {})
  });

  // Items Bank picker state (products/services from `catalog` + fleet vehicles from `vehicles`)
  const bankItems = useMemo(() => {
    const catEntries = (Array.isArray(catalog) ? catalog : []).map(item => {
      const hasSale = item.onSale && Number(item.salePrice) > 0;
      const price = hasSale ? Number(item.salePrice) : Number(item.unitPrice || 0);
      return {
        key: `cat:${item.id}`,
        sourceLabel: `${item.division} (${item.itemType || 'Product'})${hasSale ? ' • SALE' : ''}`,
        name: `${item.name}${hasSale ? ' [ON SALE]' : ''}`,
        unitLabel: 'Units',
        unitRate: price,
        meta: item.unit || ''
      };
    });
    const fleetEntries = (Array.isArray(vehicles) ? vehicles : []).map(v => ({
      key: `veh:${v.id}`,
      sourceLabel: `Tunz Cars Fleet (${v.town || 'Kavieng'})`,
      name: `${v.name} (${v.plate})`,
      unitLabel: 'Days',
      unitRate: Number(v.dailyRate || 250),
      meta: v.category || ''
    }));
    return [...catEntries, ...fleetEntries];
  }, [catalog, vehicles]);

  const [selectedBankKey, setSelectedBankKey] = useState(bankItems[0]?.key || '');
  const [bankQty, setBankQty] = useState(1);
  const [bankPrice, setBankPrice] = useState(bankItems[0]?.unitRate ?? 0);

  useEffect(() => {
    const found = bankItems.find(b => b.key === selectedBankKey) || bankItems[0];
    if (found) {
      if (!selectedBankKey) setSelectedBankKey(found.key);
      setBankPrice(found.unitRate);
    }
  }, [selectedBankKey, bankItems]);

  const handleBankSelectionChange = (nextKey) => {
    setSelectedBankKey(nextKey);
    const found = bankItems.find(b => b.key === nextKey);
    if (found) {
      setBankPrice(found.unitRate);
      setBankQty(1);
    }
  };

  const addItemFromBank = () => {
    const found = bankItems.find(b => b.key === selectedBankKey) || bankItems[0];
    if (!found) return;
    const q = Math.max(1, parseInt(bankQty || '1', 10) || 1);
    const p = Number(bankPrice ?? found.unitRate ?? 0);
    const newLine = {
      id: `bank-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: found.name,
      qty: q,
      unitLabel: found.unitLabel || 'Units',
      unitRate: p
    };
    setForm(prev => ({
      ...prev,
      extraItems: [...(Array.isArray(prev.extraItems) ? prev.extraItems : []), newLine]
    }));
  };

  const updateExtraLine = (id, patch) => {
    setForm(prev => ({
      ...prev,
      extraItems: (prev.extraItems || []).map(l => (l.id === id ? { ...l, ...patch } : l))
    }));
  };

  const removeExtraLine = (id) => {
    setForm(prev => ({
      ...prev,
      extraItems: (prev.extraItems || []).filter(l => l.id !== id)
    }));
  };

  const isCars = form.division === 'Tunz Cars';
  const isTrip = form.unitLabel === 'Trip';
  const computedQty = Math.max(1, Number(form.qty || 1));
  const mainLineTotal = computedQty * Number(form.unitRate || 0);
  const extrasList = Array.isArray(form.extraItems) ? form.extraItems : [];
  const extrasTotal = extrasList.reduce(
    (sum, item) => sum + Math.max(1, Number(item.qty || 1)) * Number(item.unitRate || 0),
    0
  );
  const computedTotal = mainLineTotal + extrasTotal;

  const addDaysToDateStr = (startStr, numDays) => {
    const baseStr = startStr || today;
    const d = new Date(baseStr + 'T00:00:00');
    if (isNaN(d.getTime())) return baseStr;
    d.setDate(d.getDate() + Math.max(0, Number(numDays || 1) - 1));
    return d.toISOString().slice(0, 10);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...form, qty: computedQty, extraItems: extrasList, totalAmount: computedTotal });
        }}
        className="bg-white rounded-2xl p-6 max-w-2xl w-full space-y-3.5 shadow-xl my-8"
      >
        <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
          <h3 className="text-lg font-bold text-[#162238]">
            {initial?.id ? `Edit ${form.type}` : `Create ${form.type}`}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-slate-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Division</label>
            <select
              value={form.division}
              onChange={e => setForm({
                ...form,
                division: e.target.value,
                unitLabel: e.target.value === 'Tunz Cars' ? 'Days' : 'Units'
              })}
              className="w-full border rounded-lg px-2 py-2 text-xs"
            >
              <option>Tunz Cars</option>
              <option>Tunz Organics</option>
              <option>Tech & Merch</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Doc Type</label>
            <select
              value={form.type}
              onChange={e => setForm({
                ...form,
                type: e.target.value,
                status: e.target.value === 'Official Receipt' ? 'Paid in Full' : form.status
              })}
              className="w-full border rounded-lg px-2 py-2 text-xs"
            >
              <option>Quotation</option>
              <option>Proforma Invoice</option>
              <option>Official Receipt</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Issue Date</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full border rounded-lg px-2 py-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Client / Organization *</label>
            <input required value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone / Contact</label>
            <input value={form.clientContact} onChange={e => setForm({ ...form, clientContact: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Client Email</label>
            <input type="email" placeholder="client@example.com" value={form.clientEmail || ''} onChange={e => setForm({ ...form, clientEmail: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#162238]">Primary Item / Service</div>
          <div>
            <label className="block text-xs font-semibold mb-1">Vehicle / Item Description *</label>
            <input required value={form.itemSummary} onChange={e => setForm({ ...form, itemSummary: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm bg-white" />
          </div>

          {isCars && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={form.startDate || today}
                  onChange={e => {
                    const s = e.target.value;
                    const daysNow = Math.max(1, Number(form.qty || 1));
                    setForm(prev => ({
                      ...prev,
                      startDate: s,
                      endDate: addDaysToDateStr(s, daysNow)
                    }));
                  }}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Return Date *</label>
                <input
                  type="date"
                  required
                  min={form.startDate || today}
                  value={form.endDate || form.startDate || today}
                  onChange={e => {
                    const endVal = e.target.value;
                    const sVal = form.startDate || today;
                    const nextDays = calcDaysInclusive(sVal, endVal);
                    setForm(prev => ({ ...prev, endDate: endVal, qty: nextDays }));
                  }}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                {isCars ? (isTrip ? 'Trips' : 'Duration (Days)') : 'Quantity (Units)'}
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.qty ?? ''}
                onChange={e => {
                  const rawVal = e.target.value;
                  const parsedDays = Math.max(1, parseInt(rawVal || '1', 10) || 1);
                  setForm(prev => ({
                    ...prev,
                    qty: rawVal === '' ? '' : parsedDays,
                    endDate: (isCars && !isTrip) ? addDaysToDateStr(prev.startDate || today, parsedDays) : prev.endDate
                  }));
                }}
                onBlur={() => {
                  if (!form.qty || Number(form.qty) < 1) {
                    setForm(prev => ({ ...prev, qty: 1 }));
                  }
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {isCars ? 'Daily Rate (PGK)' : 'Unit Rate (PGK)'}
              </label>
              <input type="number" step="0.01" required value={form.unitRate} onChange={e => setForm({ ...form, unitRate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm font-bold bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Subtotal</label>
              <div className="border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm font-extrabold text-[#162238]">
                {formatPGK(mainLineTotal)}
              </div>
            </div>
          </div>
        </div>

        {/* Add Several Items from the Items Bank */}
        <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200 space-y-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A7B3E]">
              Add Items from Items Bank ({extrasList.length} added)
            </div>
            <p className="text-[11px] text-slate-500">
              Select products, services, or fleet items from your catalog bank, set quantity and price, and click Add to Quote.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-white p-2.5 rounded-xl border border-amber-200">
            <div className="sm:col-span-6">
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Select Item from Bank</label>
              <select
                value={selectedBankKey}
                onChange={e => handleBankSelectionChange(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-semibold bg-slate-50"
              >
                {bankItems.map(b => (
                  <option key={b.key} value={b.key}>
                    {b.name} — {b.sourceLabel} ({formatPGK(b.unitRate)})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Qty</label>
              <input
                type="number"
                min="1"
                value={bankQty}
                onChange={e => setBankQty(Math.max(1, parseInt(e.target.value || '1', 10) || 1))}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Price (PGK)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={bankPrice}
                onChange={e => setBankPrice(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={addItemFromBank}
                className="w-full py-2 px-2.5 rounded-lg bg-[#162238] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5 text-[#E5C98B]" /> Add
              </button>
            </div>
          </div>

          {extrasList.length > 0 && (
            <div className="space-y-2">
              {extrasList.map((line) => {
                const lQty = Math.max(1, Number(line.qty || 1));
                const lRate = Number(line.unitRate || 0);
                const lSub = lQty * lRate;
                return (
                  <div key={line.id} className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-lg border border-slate-200">
                    <div className="col-span-12 sm:col-span-5">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Item Description</label>
                      <input
                        type="text"
                        required
                        value={line.name || ''}
                        onChange={e => updateExtraLine(line.id, { name: e.target.value })}
                        className="w-full border rounded-lg px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Qty</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={line.qty ?? 1}
                        onChange={e => updateExtraLine(line.id, { qty: Math.max(1, parseInt(e.target.value || '1', 10) || 1) })}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Price (PGK)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={line.unitRate ?? 0}
                        onChange={e => updateExtraLine(line.id, { unitRate: e.target.value })}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2 text-right">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Subtotal</label>
                      <div className="text-xs font-extrabold text-[#162238] py-1.5">{formatPGK(lSub)}</div>
                    </div>
                    <div className="col-span-1 flex justify-end pt-3">
                      <button
                        type="button"
                        onClick={() => removeExtraLine(line.id)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                        title="Remove Item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Notes / Reference</label>
          <input value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center text-xs font-extrabold text-[#162238]">
          <span>
            Grand Total ({computedQty} {isCars ? (computedQty === 1 ? 'Day' : 'Days') : 'Units'} × {formatPGK(form.unitRate)}
            {extrasList.length > 0 ? ` + ${extrasList.length} bank item(s)` : ''}):
          </span>
          <span className="text-sm text-[#9E2A2B]">{formatPGK(computedTotal)}</span>
        </div>

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-bold">Save {form.type}</button>
        </div>
      </form>
    </div>
  );
}

function PaymentModal({ documents, onClose, onSave }) {
  const [form, setForm] = useState({ docId: documents[0]?.id || '', date: new Date().toISOString().slice(0, 10), amount: documents[0]?.totalAmount || 250, method: 'BSP Bank Transfer', reference: '' });
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="bg-white rounded-2xl p-6 max-w-md w-full space-y-3 shadow-xl">
        <h3 className="text-lg font-bold text-[#162238]">Record Group Payment</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">Linked Invoice / Quote</label>
          <select value={form.docId} onChange={e => setForm({ ...form, docId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
            <option value="">-- Direct Deposit --</option>
            {documents.map(d => <option key={d.id} value={d.id}>{d.id} ({d.division}) — {d.clientName}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Amount (PGK) *</label>
            <input type="number" required value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Date</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Reference #</label>
          <input value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold">Confirm Payment</button>
        </div>
      </form>
    </div>
  );
}

function ExpenseModal({ onClose, onSave }) {
  const [form, setForm] = useState({ division: 'Tunz Cars', date: new Date().toISOString().slice(0, 10), category: 'Fuel & Servicing', amount: 0, notes: '' });
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="bg-white rounded-2xl p-6 max-w-md w-full space-y-3 shadow-xl">
        <h3 className="text-lg font-bold text-[#162238]">Log Group Expense</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">Amount (PGK) *</label>
          <input type="number" required value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm font-bold" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Notes</label>
          <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold">Save Expense</button>
        </div>
      </form>
    </div>
  );
}

function ApproveRequestModal({ inquiry, onClose, onApproveAndSavePdf }) {
  const [form, setForm] = useState({
    ...inquiry,
    extraItems: Array.isArray(inquiry?.extraItems) ? inquiry.extraItems : []
  });
  const isCars = form.division === 'Tunz Cars';
  const isTrip = form.pricingMode === 'flat_trip' || form.unitLabel === 'Trip';
  const qtyVal = Math.max(1, Number(form.qty || 1));
  const rateVal = Number(form.unitRate || 0);
  const mainLineTotal = qtyVal * rateVal;

  const extras = Array.isArray(form.extraItems) ? form.extraItems : [];
  const extrasTotal = extras.reduce(
    (sum, item) => sum + Math.max(1, Number(item.qty || 1)) * Number(item.unitRate || 0),
    0
  );
  const totalVal = mainLineTotal + extrasTotal;

  const addExtraItem = () => {
    setForm(prev => ({
      ...prev,
      extraItems: [
        ...(prev.extraItems || []),
        { id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: '', qty: 1, unitLabel: 'Units', unitRate: 0 }
      ]
    }));
  };

  const updateExtraItem = (id, patch) => {
    setForm(prev => ({
      ...prev,
      extraItems: (prev.extraItems || []).map(item => (item.id === id ? { ...item, ...patch } : item))
    }));
  };

  const removeExtraItem = (id) => {
    setForm(prev => ({
      ...prev,
      extraItems: (prev.extraItems || []).filter(item => item.id !== id)
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/65 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onApproveAndSavePdf({ ...form, qty: qtyVal, unitRate: rateVal, extraItems: extras, totalAmount: totalVal });
        }}
        className="bg-white rounded-2xl p-6 max-w-2xl w-full space-y-3.5 shadow-2xl my-8"
      >
        <div className="flex justify-between items-center border-b border-slate-200 pb-3">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A7B3E]">{form.division} • {form.id}</span>
            <h3 className="text-lg font-extrabold text-[#162238]">Edit & Approve Request → Generate Quote PDF</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-slate-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Client Name *</label>
            <input required value={form.clientName || ''} onChange={e => setForm({ ...form, clientName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Organization</label>
            <input value={form.organization || ''} onChange={e => setForm({ ...form, organization: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp / Phone Number *</label>
            <input required value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Client Email Address</label>
            <input type="email" placeholder="client@example.com" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#162238]">Primary Quote Item / Service</div>
          <div>
            <label className="block text-xs font-semibold mb-1">Service / Item Summary *</label>
            <input required value={form.itemSummary || ''} onChange={e => setForm({ ...form, itemSummary: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm bg-white" />
          </div>

          {isCars && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Start Date</label>
                <input
                  type="date"
                  value={form.startDate || ''}
                  onChange={e => {
                    const s = e.target.value;
                    const days = calcDaysInclusive(s, form.endDate || s);
                    setForm({ ...form, startDate: s, qty: isTrip ? 1 : days });
                  }}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">End / Return Date</label>
                <input
                  type="date"
                  min={form.startDate}
                  value={form.endDate || ''}
                  onChange={e => {
                    const end = e.target.value;
                    const days = calcDaysInclusive(form.startDate || end, end);
                    setForm({ ...form, endDate: end, qty: isTrip ? 1 : days });
                  }}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                {isCars ? (isTrip ? 'Trips' : 'Duration (Days)') : 'Quantity'}
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.qty ?? 1}
                onChange={e => setForm({ ...form, qty: Math.max(1, parseInt(e.target.value || '1', 10) || 1) })}
                className="w-full border rounded-lg px-3 py-2 text-sm font-bold bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Unit / Daily Rate (PGK)</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.unitRate ?? 0}
                onChange={e => setForm({ ...form, unitRate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm font-bold bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Line Subtotal</label>
              <div className="border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm font-extrabold text-[#162238]">
                {formatPGK(mainLineTotal)}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Quote Items (Name, Quantity, Price) */}
        <div className="bg-amber-50/50 p-3.5 rounded-xl border border-amber-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A7B3E]">
                Other Quote Items ({extras.length})
              </div>
              <p className="text-[11px] text-slate-500">Add extra products, freight, driver fees, or accessories with quantity and price.</p>
            </div>
            <button
              type="button"
              onClick={addExtraItem}
              className="px-3 py-1.5 rounded-lg bg-[#162238] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#E5C98B]" /> Add Item
            </button>
          </div>

          {extras.length > 0 && (
            <div className="space-y-2">
              {extras.map((item) => {
                const iQty = Math.max(1, Number(item.qty || 1));
                const iRate = Number(item.unitRate || 0);
                const iSub = iQty * iRate;
                return (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-lg border border-slate-200">
                    <div className="col-span-12 sm:col-span-5">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Item / Description *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Freight / Extra Shirt / Charger"
                        value={item.name || ''}
                        onChange={e => updateExtraItem(item.id, { name: e.target.value })}
                        className="w-full border rounded-lg px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Qty *</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.qty ?? 1}
                        onChange={e => updateExtraItem(item.id, { qty: Math.max(1, parseInt(e.target.value || '1', 10) || 1) })}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Price (PGK) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={item.unitRate ?? 0}
                        onChange={e => updateExtraItem(item.id, { unitRate: e.target.value })}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2 text-right">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Subtotal</label>
                      <div className="text-xs font-extrabold text-[#162238] py-1.5">{formatPGK(iSub)}</div>
                    </div>
                    <div className="col-span-1 flex justify-end pt-3">
                      <button
                        type="button"
                        onClick={() => removeExtraItem(item.id)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                        title="Remove Item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Quote Terms / Route / Notes</label>
          <input value={form.details || ''} onChange={e => setForm({ ...form, details: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex justify-between items-center text-xs font-extrabold text-[#162238]">
          <span>Approved Quote Total (10% PNG GST Incl.):</span>
          <span className="text-base text-[#9E2A2B]">{formatPGK(totalVal)}</span>
        </div>

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-slate-100 text-xs font-bold">Cancel</button>
          <button type="submit" className="flex-1 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5">
            <Download className="w-4 h-4" /> Approve, Save Quote PDF & Share
          </button>
        </div>
      </form>
    </div>
  );
}

class SuiteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || String(error) };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="bg-white rounded-2xl border-2 border-red-500 p-6 max-w-lg w-full shadow-xl space-y-4">
            <h2 className="text-lg font-extrabold text-red-700">Tunz Accessories — Display Recovery</h2>
            <pre className="bg-slate-900 text-red-300 text-xs p-3 rounded-lg overflow-x-auto">{this.state.errorMessage}</pre>
            <button onClick={() => window.location.reload()} className="px-4 py-2 rounded-lg bg-[#162238] text-white text-xs font-bold">Reload</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function TunzAccessoriesRoot() {
  return (
    <SuiteErrorBoundary>
      <TunzAccessoriesSuite />
    </SuiteErrorBoundary>
  );
}
