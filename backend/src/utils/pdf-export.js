import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

// -------------------- __dirname (ESM) --------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// -------------------- Lazy load pdfmake --------------------
let PdfPrinter = null;

function getPrinter() {
  if (!PdfPrinter) {
    // Use createRequire to load the CommonJS version
    const _require = createRequire(import.meta.url);

    // Load from compiled CommonJS version (js/Printer.js)
    const PrinterModule = _require("pdfmake/js/Printer");
    const _PdfPrinter = PrinterModule.default || PrinterModule;

    const fonts = {
      THSarabun: {
        normal: path.join(__dirname, "../assets/fonts/THSarabunNew.ttf"),
        bold: path.join(__dirname, "../assets/fonts/THSarabunNew-Bold.ttf"),
      },
    };

    PdfPrinter = new _PdfPrinter(fonts);
  }

  return PdfPrinter;
}

export function createPdfDocument(docDefinition) {
  const printer = getPrinter();
  return printer.createPdfKitDocument(docDefinition);
}

// -------------------- Helpers --------------------
export function formatThaiDate(date = new Date()) {
  const months = [
    "มกราคม",
    "กุมภาพันธ์",
    "มีนาคม",
    "เมษายน",
    "พฤษภาคม",
    "มิถุนายน",
    "กรกฎาคม",
    "สิงหาคม",
    "กันยายน",
    "ตุลาคม",
    "พฤศจิกายน",
    "ธันวาคม",
  ];

  const day = date.getDate();
  const monthName = months[date.getMonth()];
  const yearBE = date.getFullYear() + 543;

  return `${day} ${monthName} ${yearBE}`;
}

// -------------------- Survey Request PDF Builder (with quantities) --------------------
export function buildSurveyRequestPdf({
  sectionName,
  sectionColor,
  rows,
  fiscalYear,
  facilityInfo,
  facilityStaff,
}) {
  const dateText = formatThaiDate();
  const dots = ".....................................................";

  // Calculate total quantity
  const totalQuantity = rows.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const tableRows = rows.map((item, idx) => [
    { text: String(idx + 1), alignment: "center" },
    { text: item.name },
    { text: item.unit, alignment: "center" },
    { text: String(item.quantity), alignment: "center" },
  ]);

  // Add total row
  tableRows.push([
    { text: "", alignment: "center" },
    { text: "รวมทั้งหมด", bold: true, alignment: "right" },
    { text: "", alignment: "center" },
    { text: String(totalQuantity), bold: true, alignment: "center" },
  ]);

  // Staff info for signature
  const staffName = facilityStaff
    ? `${facilityStaff.prefix?.name || ""}${facilityStaff.fname || ""} ${facilityStaff.lname || ""}`
    : "";
  const staffPosition = facilityStaff?.position?.name || dots;

  return {
    pageSize: "A4",
    pageOrientation: "portrait",
    pageMargins: [40, 40, 40, 40],
    defaultStyle: { font: "THSarabun", fontSize: 14 },
    content: [
      {
        text: "แบบสำรวจความต้องการอุปกรณ์เครื่องช่วยความพิการ องค์การบริหารส่วนจังหวัดสกลนคร",
        alignment: "center",
        bold: true,
        fontSize: 16,
        margin: [0, 0, 0, 6],
      },
      {
        text: `ชื่อหน่วยงาน ${facilityInfo?.name || dots}  อำเภอ ${facilityInfo?.amphoe?.name || dots}`,
        alignment: "center",
        margin: [0, 0, 0, 6],
      },
      {
        text: `ปีงบประมาณ ${fiscalYear}`,
        alignment: "center",
        margin: [0, 0, 0, 10],
      },
      {
        table: {
          headerRows: 2,
          widths: [45, "*", 70, 70],
          body: [
            [
              {
                text: sectionName,
                colSpan: 4,
                bold: true,
                alignment: "center",
                fillColor: sectionColor,
              },
              {},
              {},
              {},
            ],
            [
              { text: "ลำดับ", alignment: "center", bold: true },
              { text: "รายการอุปกรณ์", alignment: "center", bold: true },
              { text: "หน่วย", alignment: "center", bold: true },
              { text: "จำนวน", alignment: "center", bold: true },
            ],
            ...tableRows,
          ],
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          paddingLeft: () => 6,
          paddingRight: () => 6,
          paddingTop: () => 4,
          paddingBottom: () => 4,
        },
      },
      { text: "\n\n" },
      {
        columns: [
          { text: "ลงชื่อ", width: 50 },
          { text: "", width: 160 },
          { text: "ผู้รับผิดชอบ", width: "*", alignment: "left" },
        ],
        columnGap: 5,
        margin: [0, 20, 0, 0],
      },
      {
        columns: [
          { text: "", width: 20 },
          {
            width: 240,
            text: `(${staffName}${facilityStaff ? "" : "                                                      "})`,
            alignment: "left",
            margin: [10, 2, 0, 0],
          },
          { text: "", width: "*" },
        ],
        columnGap: 5,
      },
      { text: `ตำแหน่ง ${staffPosition}` },
      { text: `ชื่อหน่วยงาน ${facilityInfo?.name || dots}` },
      { text: `วันที่ ${dateText}` },
    ],
  };
}

