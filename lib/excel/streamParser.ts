import ExcelJS from "exceljs";
import MasterRecord from "@/lib/models/MasterRecord";
import ImportJob from "@/lib/models/ImportJob";

// Excel ke column headers ko hamare schema fields se map karte hain
// (agar Excel me column ka naam thoda alag ho to yahan add kar dein)
const HEADER_MAP: Record<string, string> = {
  dts_id: "dts_id",
  "dts id": "dts_id",
  dts_name: "dts_name",
  "dts name": "dts_name",
  feeder_id: "feeder_id",
  "feeder id": "feeder_id",
  feeder_name: "feeder_name",
  "feeder name": "feeder_name",
  rating: "rating",
  type: "type",
};

const BATCH_SIZE = 500;

// Excel cells kabhi plain string hote hain, kabhi "rich text" object
// ({richText: [...]}) ya formula result ({result: ...}) - ye function
// sab cases handle kar ke asal text nikalta hai
function getCellText(cellValue: any): string {
  if (cellValue == null) return "";
  if (typeof cellValue === "string") return cellValue.trim();
  if (typeof cellValue === "number") return String(cellValue);
  if (typeof cellValue === "object") {
    if (Array.isArray(cellValue.richText)) {
      return cellValue.richText.map((rt: any) => rt.text).join("").trim();
    }
    if (cellValue.text) return String(cellValue.text).trim();
    if (cellValue.result != null) return String(cellValue.result).trim();
    if (cellValue.hyperlink) return String(cellValue.text || cellValue.hyperlink).trim();
  }
  return String(cellValue).trim();
}

export async function processExcelImport(filePath: string, jobId: string) {
  const job = await ImportJob.findById(jobId);
  if (!job) throw new Error("Import job nahi mila");

  job.status = "processing";
  await job.save();

  try {
    let headers: string[] = [];
    let batch: any[] = [];
    let totalRows = 0;
    let processedRows = 0;
    const errors: string[] = [];

    // sharedStrings: 'cache' zaroori hai kyunke .xlsx files me text values
    // (shared strings) kabhi kabhi sheet data se pehle/baad order se bahar
    // aati hain - cache mode poori file pehle parse kar leta hai taake
    // text cells khaali na aayein
    const reader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {
      sharedStrings: "cache",
      styles: "cache",
      hyperlinks: "cache",
      entries: "emit",
    });

    for await (const worksheetReader of reader) {
      for await (const row of worksheetReader) {
        const rowNumber = row.number;

        if (rowNumber === 1) {
          // Pehli row headers hai
          row.eachCell((cell, colNumber) => {
            const rawHeader = getCellText(cell.value).toLowerCase();
            headers[colNumber] = HEADER_MAP[rawHeader] || rawHeader;
          });
          console.log("DEBUG headers:", JSON.stringify(headers));
          continue;
        }

        totalRows++;
        const record: Record<string, any> = {};

        row.eachCell((cell, colNumber) => {
          const key = headers[colNumber];
          if (key) {
            record[key] = getCellText(cell.value);
          }
        });

        if (totalRows <= 3) {
          console.log(`DEBUG row ${rowNumber}:`, JSON.stringify(record));
        }

        if (!record.dts_id) {
          errors.push(`Row ${rowNumber}: dts_id khaali hai, skip kiya gaya`);
          continue;
        }

        batch.push({
          updateOne: {
            filter: { dts_id: record.dts_id },
            update: {
              $set: {
                dts_name: record.dts_name || "",
                feeder_id: record.feeder_id || "",
                feeder_name: record.feeder_name || "",
                rating: record.rating || "",
                type: record.type || "",
              },
            },
            upsert: true,
          },
        });

        if (batch.length >= BATCH_SIZE) {
          await MasterRecord.bulkWrite(batch);
          processedRows += batch.length;
          batch = [];

          // Progress update karte hain taake admin UI poll kar sake
          job.processedRows = processedRows;
          job.totalRows = totalRows;
          await job.save();
        }
      }
    }

    // Bacha hua last batch
    if (batch.length > 0) {
      await MasterRecord.bulkWrite(batch);
      processedRows += batch.length;
    }

    job.status = "done";
    job.totalRows = totalRows;
    job.processedRows = processedRows;
    job.errors = errors;
    job.finishedAt = new Date();
    await job.save();

    return { totalRows, processedRows, errors };
  } catch (error: any) {
    job.status = "failed";
    job.errors = [...(job.errors || []), error.message];
    job.finishedAt = new Date();
    await job.save();
    throw error;
  }
}

// import ExcelJS from "exceljs";
// import MasterRecord from "@/lib/models/MasterRecord";
// import ImportJob from "@/lib/models/ImportJob";

// // Yahan humne baqi saare mapping hata di hai kyunke unki zaroorat nahi hai
// const HEADER_MAP: Record<string, string> = {
//   dts_id: "dts_id",
//   "dts id": "dts_id",
//   rating: "rating",
// };

// const BATCH_SIZE = 500;

// function getCellText(cellValue: any): string {
//   if (cellValue == null) return "";
//   if (typeof cellValue === "string") return cellValue.trim();
//   if (typeof cellValue === "number") return String(cellValue);
//   if (typeof cellValue === "object") {
//     if (Array.isArray(cellValue.richText)) {
//       return cellValue.richText.map((rt: any) => rt.text).join("").trim();
//     }
//     if (cellValue.text) return String(cellValue.text).trim();
//     if (cellValue.result != null) return String(cellValue.result).trim();
//     if (cellValue.hyperlink) return String(cellValue.text || cellValue.hyperlink).trim();
//   }
//   return String(cellValue).trim();
// }

// export async function processExcelImport(filePath: string, jobId: string) {
//   const job = await ImportJob.findById(jobId);
//   if (!job) throw new Error("Import job nahi mila");

//   job.status = "processing";
//   await job.save();

//   try {
//     let headers: string[] = [];
//     let batch: any[] = [];
//     let totalRows = 0;
//     let processedRows = 0;
//     const errors: string[] = [];

//     const reader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {
//       sharedStrings: "cache",
//       styles: "cache",
//       hyperlinks: "cache",
//       entries: "emit",
//     });

//     for await (const worksheetReader of reader) {
//       for await (const row of worksheetReader) {
//         const rowNumber = row.number;

//         if (rowNumber === 1) {
//           row.eachCell((cell, colNumber) => {
//             const rawHeader = getCellText(cell.value).toLowerCase();
//             headers[colNumber] = HEADER_MAP[rawHeader] || rawHeader;
//           });
//           console.log("DEBUG headers:", JSON.stringify(headers));
//           continue;
//         }

//         totalRows++;
//         const record: Record<string, any> = {};

//         row.eachCell((cell, colNumber) => {
//           const key = headers[colNumber];
//           if (key) {
//             record[key] = getCellText(cell.value);
//           }
//         });

//         if (!record.dts_id) {
//           errors.push(`Row ${rowNumber}: dts_id khaali hai, skip kiya gaya`);
//           continue;
//         }

//         // --- SIRF YAHAN MAIN CHANGE HAI ---
//         batch.push({
//           updateOne: {
//             filter: { dts_id: record.dts_id },
//             update: {
//               $set: {
//                 rating: record.rating || "", // Code sirf rating ko update karega
//               },
//             },
//             upsert: false, // Naya record nahi banega, sirf purane update honge
//           },
//         });

//         if (batch.length >= BATCH_SIZE) {
//           await MasterRecord.bulkWrite(batch);
//           processedRows += batch.length;
//           batch = [];

//           job.processedRows = processedRows;
//           job.totalRows = totalRows;
//           await job.save();
//         }
//       }
//     }

//     if (batch.length > 0) {
//       await MasterRecord.bulkWrite(batch);
//       processedRows += batch.length;
//     }

//     job.status = "done";
//     job.totalRows = totalRows;
//     job.processedRows = processedRows;
//     job.errors = errors;
//     job.finishedAt = new Date();
//     await job.save();

//     return { totalRows, processedRows, errors };
//   } catch (error: any) {
//     job.status = "failed";
//     job.errors = [...(job.errors || []), error.message];
//     job.finishedAt = new Date();
//     await job.save();
//     throw error;
//   }
// }