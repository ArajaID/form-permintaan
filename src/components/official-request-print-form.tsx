"use client";

import React from "react";
import { DigitalSignatureStamp } from "@/components/digital-signature";

export interface PrintableRequestData {
  id: number;
  createdAt: Date | string;
  purpose?: string | null;
  status: string;
  reason?: string | null;
  reviewedAt?: Date | string | null;
  handedOverAt?: Date | string | null;
  requester: {
    name: string;
    email?: string;
    nik?: string | null;
  };
  reviewer?: {
    name: string;
    email?: string;
    nik?: string | null;
    role: string;
  } | null;
  handedOverByUser?: {
    name: string;
    email?: string;
    nik?: string | null;
    role: string;
  } | null;
  requestItems: Array<{
    id: number;
    quantity: number;
    realizedQuantity?: number | null;
    note?: string | null;
    item: {
      name: string;
      unit: string;
      category?: string | null;
    };
  }>;
}

interface OfficialRequestPrintFormProps {
  request: PrintableRequestData;
  filterDivision?: "all" | "ga" | "purchasing";
}

export function OfficialRequestPrintForm({ request, filterDivision = "all" }: OfficialRequestPrintFormProps) {
  const filteredItems = request.requestItems.filter((item) => {
    if (filterDivision === "ga") return (item.item.category || "ga") === "ga";
    if (filterDivision === "purchasing") return item.item.category === "purchasing";
    return true;
  });

  const displayItems = filteredItems.length > 0 ? filteredItems : request.requestItems;

  const totalQuantity = displayItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const totalRealizedQuantity = displayItems.reduce(
    (sum, item) => sum + (item.realizedQuantity ?? item.quantity),
    0
  );
  const totalItemsCount = displayItems.length;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "disetujui":
        return "Disetujui Atasan (Siap Diserahkan)";
      case "diserahkan":
        return "Barang Telah Diserahkan";
      case "ditolak":
        return "Ditolak Atasan";
      default:
        return "Menunggu Persetujuan";
    }
  };

  const formattedCreatedDate = new Date(request.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const formattedCreatedTime = new Date(request.createdAt).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const printDateStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const tableHeaderBg = "#f1f5f9";
  const cellBorderStyle = "1px solid #000000";
  const tableBorderStyle = "1.5px solid #000000";

  const isHandedOver = request.status === "diserahkan";

  // Check categories present in items
  const hasGA = displayItems.some((i) => (i.item.category || "ga") === "ga");
  const hasPurchasing = displayItems.some((i) => i.item.category === "purchasing");
  let divisionLabel = "DIVISI GA & PURCHASING";
  if (filterDivision === "ga" || (hasGA && !hasPurchasing)) {
    divisionLabel = "DIVISI GENERAL AFFAIRS (GA)";
  } else if (filterDivision === "purchasing" || (hasPurchasing && !hasGA)) {
    divisionLabel = "DIVISI PURCHASING";
  }

  return (
    <div
      style={{
        fontFamily: "Arial, Helvetica, sans-serif",
        width: "100%",
        boxSizing: "border-box",
        background: "#ffffff",
        color: "#000000",
        fontSize: "9.5pt",
        lineHeight: "1.4",
        padding: "2px",
      }}
    >
      {/* Draft Banner if before handover */}
      {!isHandedOver && (
        <div
          style={{
            backgroundColor: "#fffbeb",
            border: "1px dashed #d97706",
            color: "#92400e",
            padding: "6px 12px",
            borderRadius: "6px",
            marginBottom: "12px",
            fontSize: "8.5pt",
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          ⚠️ DRAFT CETAKAN PERMINTAAN — SEBELUM DISERAHKAN (TANPA TTD GA / PURCHASING)
        </div>
      )}

      {/* Kop Surat Perusahaan */}
      <div
        style={{
          borderBottom: "3px double #000000",
          paddingBottom: "8px",
          marginBottom: "14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "12.5pt",
              fontWeight: "bold",
              margin: "0",
              letterSpacing: "0.3px",
              color: "#000000",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            PT UNINDO AJIDHARMA INDUSTRY
          </h1>
          <p style={{ fontSize: "8.5pt", color: "#444444", margin: "2px 0 0 0", fontWeight: "bold" }}>
            {divisionLabel}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <h2
            style={{
              fontSize: "11pt",
              fontWeight: "bold",
              margin: "0",
              textTransform: "uppercase",
              textDecoration: "underline",
              color: "#000000",
            }}
          >
            {isHandedOver ? "FORM PERMINTAAN & PENYERAHAN BARANG" : "DRAFT FORM PERMINTAAN BARANG"}
          </h2>
          <p style={{ fontSize: "9pt", fontWeight: "bold", margin: "3px 0 0 0", color: "#000000" }}>
            No. Registrasi: NGR-REQ-#{request.id}
          </p>
          <p style={{ fontSize: "8pt", color: "#555555", margin: "1px 0 0 0" }}>
            Tgl Cetak: {printDateStr} WIB
          </p>
        </div>
      </div>

      {/* Structured Information Table */}
      <table
        style={{
          width: "100%",
          tableLayout: "fixed",
          borderCollapse: "collapse",
          border: tableBorderStyle,
          boxSizing: "border-box",
          fontSize: "8.5pt",
          marginBottom: "14px",
          background: "#ffffff",
        }}
      >
        <tbody>
          <tr>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", width: "18%", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
              No. Permintaan
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", width: "32%", fontWeight: "bold", boxSizing: "border-box" }}>
              NGR-REQ-#{request.id}
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", width: "18%", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
              Tanggal Pengajuan
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", width: "32%", boxSizing: "border-box" }}>
              {formattedCreatedDate} ({formattedCreatedTime} WIB)
            </td>
          </tr>
          <tr>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
              Pemohon (Leader)
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
              {request.requester.name} ({request.requester.nik || request.requester.email})
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
              Status Dokumen
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", textTransform: "uppercase", boxSizing: "border-box" }}>
              {getStatusLabel(request.status)}
            </td>
          </tr>
          <tr>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
              Keperluan Produksi
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
              {request.purpose || "-"}
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
              Penyetuju (Supervisor/PM)
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
              {request.reviewer ? `${request.reviewer.name} (${request.reviewer.nik || request.reviewer.email})` : "-"}
            </td>
          </tr>
          {request.reviewedAt && (
            <tr>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
                Tanggal Persetujuan
              </td>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
                {new Date(request.reviewedAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </td>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
                Catatan Keputusan
              </td>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
                {request.reason || "-"}
              </td>
            </tr>
          )}
          {request.handedOverAt && (
            <tr>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
                Waktu Penyerahan
              </td>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
                {new Date(request.handedOverAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}{" "}
                (
                {new Date(request.handedOverAt).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                WIB)
              </td>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", background: tableHeaderBg, boxSizing: "border-box" }}>
                Petugas Penyerah
              </td>
              <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
                {request.handedOverByUser
                  ? `${request.handedOverByUser.name} (${
                      request.handedOverByUser.role === "ga"
                        ? "Tim GA"
                        : request.handedOverByUser.role === "purchasing"
                        ? "Purchasing"
                        : request.handedOverByUser.role
                    })`
                  : "-"}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Goods Detail Table */}
      <div style={{ marginBottom: "5px", fontWeight: "bold", fontSize: "9pt", display: "flex", justifyContent: "space-between" }}>
        <span>RINCIAN BARANG PRODUKSI YANG DIMINTA:</span>
        <span style={{ fontSize: "8pt", color: "#666666" }}>Kategori: {divisionLabel}</span>
      </div>
      <table
        style={{
          width: "100%",
          tableLayout: "fixed",
          borderCollapse: "collapse",
          border: tableBorderStyle,
          boxSizing: "border-box",
          fontSize: "8.5pt",
          marginBottom: "20px",
          background: "#ffffff",
        }}
      >
        <thead>
          <tr style={{ background: tableHeaderBg }}>
            <th style={{ border: cellBorderStyle, padding: "5px", width: "5%", textAlign: "center", boxSizing: "border-box" }}>
              NO
            </th>
            <th style={{ border: cellBorderStyle, padding: "5px 8px", width: isHandedOver ? "28%" : "34%", textAlign: "left", boxSizing: "border-box" }}>
              NAMA BARANG PRODUKSI
            </th>
            <th style={{ border: cellBorderStyle, padding: "5px", width: "10%", textAlign: "center", boxSizing: "border-box" }}>
              SATUAN
            </th>
            <th style={{ border: cellBorderStyle, padding: "5px 8px", width: isHandedOver ? "15%" : "18%", textAlign: "right", boxSizing: "border-box" }}>
              JUMLAH DIMINTA
            </th>
            {isHandedOver && (
              <th style={{ border: cellBorderStyle, padding: "5px 8px", width: "17%", textAlign: "right", boxSizing: "border-box" }}>
                REALISASI DISERAHKAN
              </th>
            )}
            <th style={{ border: cellBorderStyle, padding: "5px 8px", width: isHandedOver ? "25%" : "30%", textAlign: "left", boxSizing: "border-box" }}>
              CATATAN / SPESIFIKASI KHUSUS
            </th>
          </tr>
        </thead>
        <tbody>
          {displayItems.map((ri, idx) => {
            const realizedQty = ri.realizedQuantity ?? ri.quantity;
            const itemCat = ri.item.category || "ga";
            return (
              <tr key={ri.id}>
                <td style={{ border: cellBorderStyle, padding: "5px", textAlign: "center", boxSizing: "border-box" }}>
                  {idx + 1}
                </td>
                <td style={{ border: cellBorderStyle, padding: "5px 8px", fontWeight: "bold", boxSizing: "border-box", wordBreak: "break-word" }}>
                  {ri.item.name}{" "}
                  <span
                    style={{
                      fontSize: "7.5pt",
                      fontWeight: "bold",
                      color: itemCat === "purchasing" ? "#92400e" : "#065f46",
                      backgroundColor: itemCat === "purchasing" ? "#fef3c7" : "#d1fae5",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      marginLeft: "4px",
                      border: `1px solid ${itemCat === "purchasing" ? "#fde68a" : "#a7f3d0"}`,
                    }}
                  >
                    [{itemCat.toUpperCase()}]
                  </span>
                </td>
                <td style={{ border: cellBorderStyle, padding: "5px", textAlign: "center", boxSizing: "border-box" }}>
                  {ri.item.unit}
                </td>
                <td style={{ border: cellBorderStyle, padding: "5px 8px", textAlign: "right", fontWeight: "bold", boxSizing: "border-box" }}>
                  {ri.quantity} {ri.item.unit}
                </td>
                {isHandedOver && (
                  <td style={{ border: cellBorderStyle, padding: "5px 8px", textAlign: "right", fontWeight: "bold", color: "#047857", boxSizing: "border-box" }}>
                    {realizedQty} {ri.item.unit}
                  </td>
                )}
                <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box", wordBreak: "break-word" }}>
                  {ri.note || "-"}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr style={{ fontWeight: "bold", background: tableHeaderBg }}>
            <td colSpan={3} style={{ border: cellBorderStyle, padding: "5px 8px", textAlign: "right", boxSizing: "border-box" }}>
              TOTAL REKAPITULASI:
            </td>
            <td style={{ border: cellBorderStyle, padding: "5px 8px", textAlign: "right", boxSizing: "border-box" }}>
              {totalQuantity} Unit
            </td>
            {isHandedOver && (
              <td style={{ border: cellBorderStyle, padding: "5px 8px", textAlign: "right", color: "#047857", boxSizing: "border-box" }}>
                {totalRealizedQuantity} Unit
              </td>
            )}
            <td style={{ border: cellBorderStyle, padding: "5px 8px", boxSizing: "border-box" }}>
              ({totalItemsCount} Jenis Barang)
            </td>
          </tr>
        </tfoot>
      </table>

      {/* 3-Party Signatures Block */}
      <div style={{ marginTop: "24px", pageBreakInside: "avoid" }}>
        <table className="no-border-table" style={{ width: "100%", tableLayout: "fixed", border: "none", borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              {/* Pemohon */}
              <td style={{ border: "none", width: "33.33%", textAlign: "center", verticalAlign: "top", padding: "0 4px" }}>
                <DigitalSignatureStamp
                  title="Pemohon (Production Leader)"
                  signerName={request.requester.name}
                  signerRole="Production Leader"
                  timestamp={request.createdAt}
                  statusText="DIGITAL SIGNATURE VERIFIED"
                  requestId={request.id}
                  type="requester"
                />
              </td>

              {/* Penyetuju */}
              <td style={{ border: "none", width: "33.33%", textAlign: "center", verticalAlign: "top", padding: "0 4px" }}>
                <DigitalSignatureStamp
                  title="Penyetuju (Supervisor / PM / Admin)"
                  signerName={request.reviewer?.name}
                  signerRole={
                    request.reviewer?.role
                      ? request.reviewer.role === "supervisor"
                        ? "Supervisor"
                        : request.reviewer.role === "admin"
                          ? "Admin"
                          : "Plant Manager"
                      : undefined
                  }
                  timestamp={request.reviewedAt}
                  statusText="DIGITAL APPROVAL VERIFIED"
                  requestId={request.id}
                  type="reviewer"
                />
              </td>

              {/* Penyerah Barang: GA / Purchasing */}
              <td style={{ border: "none", width: "33.34%", textAlign: "center", verticalAlign: "top", padding: "0 4px" }}>
                {isHandedOver ? (
                  <DigitalSignatureStamp
                    title="Penyerah Barang"
                    signerName={request.handedOverByUser?.name}
                    signerRole={
                      request.handedOverByUser?.role === "ga"
                        ? "Tim GA"
                        : request.handedOverByUser?.role === "purchasing"
                        ? "Purchasing"
                        : request.handedOverByUser?.role
                    }
                    timestamp={request.handedOverAt}
                    statusText="DIGITAL HANDOVER VERIFIED"
                    requestId={request.id}
                    type="handover"
                  />
                ) : (
                  <div
                    style={{
                      border: "2px dashed #94a3b8",
                      borderRadius: "8px",
                      padding: "16px 8px",
                      backgroundColor: "#f8fafc",
                      color: "#64748b",
                      fontSize: "8.5pt",
                      textAlign: "center",
                      minHeight: "120px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      boxSizing: "border-box",
                    }}
                  >
                    <div style={{ fontWeight: "bold", fontSize: "8.5pt", color: "#475569", marginBottom: "4px" }}>
                      [ DRAFT - TANPA TTD GA / PURCHASING ]
                    </div>
                    <div style={{ fontSize: "8pt", color: "#64748b", fontWeight: "bold" }}>
                      Penyerah Barang (GA / Purchasing)
                    </div>
                    <div style={{ fontSize: "7.5pt", fontStyle: "italic", marginTop: "8px", color: "#94a3b8" }}>
                      *Tanda tangan digital diterbitkan setelah fisik barang diserahkan
                    </div>
                  </div>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer info */}
      <div
        style={{
          marginTop: "20px",
          borderTop: "1px solid #cccccc",
          paddingTop: "5px",
          fontSize: "7.5pt",
          color: "#555555",
          textAlign: "center",
        }}
      >
        Dokumen ini diproses dan dicetak secara otomatis dari Sistem Informasi Internal PT Unindo Ajidharma Industry. {isHandedOver ? "Sah sebagai bukti serah terima barang produksi." : "Draft sebelum penyerahan barang."}
      </div>
    </div>
  );
}

