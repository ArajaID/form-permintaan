"use client";

import { useState, useEffect, useTransition } from "react";
import { getRequests, handoverRequest } from "@/app/actions/request-actions";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  PackageCheck,
  Search,
  CheckCircle2,
  Clock,
  Boxes,
  User,
  ShieldCheck,
  Calendar,
  Loader2,
  FileText,
  Package,
  Send,
  Printer,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { OfficialRequestPrintForm } from "@/components/official-request-print-form";

type RequestData = Awaited<ReturnType<typeof getRequests>>[number];

export default function PenyerahanBarangPage() {
  const [requests, setRequests] = useState<RequestData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Handover Dialog State
  const [selectedRequest, setSelectedRequest] = useState<RequestData | null>(null);
  const [handoverNote, setHandoverNote] = useState("");
  const [handoverQuantities, setHandoverQuantities] = useState<{ [riId: number]: number }>({});
  const [dialogOpen, setDialogOpen] = useState(false);

  // Direct Print State
  const [printingRequest, setPrintingRequest] = useState<RequestData | null>(null);

  useEffect(() => {
    if (printingRequest) {
      const timer = setTimeout(() => {
        window.print();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [printingRequest]);

  const handleDirectPrint = (req: RequestData) => {
    if (printingRequest?.id === req.id) {
      window.print();
    } else {
      setPrintingRequest(req);
    }
  };
  useEffect(() => {
    loadData();
  }, [search]);

  const loadData = async () => {
    try {
      const data = await getRequests({ search: search || undefined });
      setRequests(data);
    } catch (err: any) {
      toast.error(err.message || "Gagal memuat daftar permintaan");
    } finally {
      setLoading(false);
    }
  };

  const readyForHandover = requests.filter((r) => r.status === "disetujui");
  const handedOverList = requests.filter((r) => r.status === "diserahkan");

  const openHandoverModal = (req: RequestData) => {
    setSelectedRequest(req);
    setHandoverNote("");
    const initialQty: { [riId: number]: number } = {};
    req.requestItems.forEach((ri: any) => {
      initialQty[ri.id] = ri.realizedQuantity ?? ri.quantity;
    });
    setHandoverQuantities(initialQty);
    setDialogOpen(true);
  };

  const handleHandoverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    const itemsQtyPayload = Object.entries(handoverQuantities).map(([id, qty]) => ({
      requestItemId: Number(id),
      quantity: Number(qty),
    }));

    startTransition(async () => {
      try {
        await handoverRequest(selectedRequest.id, itemsQtyPayload, handoverNote);
        toast.success(`Barang untuk Permintaan #${selectedRequest.id} berhasil diserahkan!`);
        setDialogOpen(false);
        setSelectedRequest(null);
        setHandoverNote("");
        loadData();
      } catch (err: any) {
        toast.error(err.message || "Gagal memproses penyerahan barang");
      }
    });
  };

  const [activeTab, setActiveTab] = useState<"ready" | "completed">("ready");
  const [selectedDivision, setSelectedDivision] = useState<"all" | "ga" | "purchasing">("all");

  const filterByDivision = (reqList: RequestData[]) => {
    if (selectedDivision === "all") return reqList;
    return reqList.filter((r) =>
      r.requestItems.some((ri: any) => (ri.item.category || "ga") === selectedDivision)
    );
  };

  const filteredReadyForHandover = filterByDivision(readyForHandover);
  const filteredHandedOverList = filterByDivision(handedOverList);

  return (
    <>
    <div className="space-y-6 max-w-6xl mx-auto pb-10 no-print">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Penyerahan Barang Produksi
              </h1>
              <p className="text-sm text-slate-500">
                Menu khusus Tim GA &amp; Purchasing untuk memproses dan menandatangani penyerahan fisik barang
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Cari ID, pemohon, barang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl border-slate-200"
          />
        </div>
      </div>

      {/* Controls & Division Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-2xs border border-slate-200">
          <button
            onClick={() => setActiveTab("ready")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
              activeTab === "ready"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Siap Diserahkan ({readyForHandover.length})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
              activeTab === "completed"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Riwayat Penyerahan ({handedOverList.length})
          </button>
        </div>

        {/* Division Filter */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl shadow-2xs border border-slate-200">
          <span className="text-[11px] font-bold text-slate-400 uppercase px-2">Divisi Penyerah:</span>
          <button
            onClick={() => setSelectedDivision("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedDivision === "all"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setSelectedDivision("ga")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedDivision === "ga"
                ? "bg-emerald-700 text-white"
                : "text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200"
            }`}
          >
            Tim GA (General Affairs)
          </button>
          <button
            onClick={() => setSelectedDivision("purchasing")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedDivision === "purchasing"
                ? "bg-amber-700 text-white"
                : "text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200"
            }`}
          >
            Tim Purchasing
          </button>
        </div>
      </div>

      {/* Tab 1: Siap Diserahkan */}
      {activeTab === "ready" && (
        <div className="space-y-4">
          {loading ? (
            <Card className="border border-slate-200/80 shadow-xs">
              <CardContent className="p-12 text-center text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
                <p>Memuat daftar barang yang siap diserahkan...</p>
              </CardContent>
            </Card>
          ) : filteredReadyForHandover.length === 0 ? (
            <Card className="border border-slate-200/80 shadow-xs rounded-2xl bg-white">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Tidak Ada Antrean Penyerahan</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
                  Semua permintaan barang yang disetujui supervisor telah diserahkan atau tidak cocok dengan filter divisi terpilih.
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredReadyForHandover.map((req) => (
              <Card key={req.id} className="border border-slate-200/80 shadow-sm rounded-2xl overflow-hidden bg-white hover:border-emerald-200 transition-all">
                <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3.5 px-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 border-emerald-200">
                        NGR-REQ-#{req.id}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-700">
                        {req.purpose || "Permintaan Barang Produksi"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold">
                        Disetujui Supervisor
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDirectPrint(req)}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 font-bold text-xs h-9 px-3 rounded-xl shadow-2xs cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 mr-1.5 text-amber-700" />
                        Cetak Draft Form (Tanpa TTD GA/Purchasing)
                      </Button>
                      <Button
                        onClick={() => openHandoverModal(req)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 px-4 rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 mr-1.5" />
                        Serahkan Barang &amp; TTD
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <span className="font-bold text-slate-400 uppercase">Pemohon:</span>
                      <p className="font-semibold text-slate-800">{req.requester.name} ({req.requester.nik || req.requester.username || req.requester.email})</p>
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-slate-400 uppercase">Penyetuju Atasan:</span>
                      <p className="font-semibold text-slate-800">
                        {req.reviewer ? `${req.reviewer.name} (${req.reviewer.role === "supervisor" ? "Supervisor" : "PM"})` : "-"}
                      </p>
                    </div>
                  </div>

                  {/* Item table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50 text-[11px]">
                          <TableHead className="w-12 text-center font-bold">No</TableHead>
                          <TableHead className="font-bold">Nama Barang</TableHead>
                          <TableHead className="text-center font-bold">Divisi Pengelola</TableHead>
                          <TableHead className="text-center font-bold">Satuan</TableHead>
                          <TableHead className="text-right font-bold">Jumlah Diminta</TableHead>
                          <TableHead className="font-bold">Catatan</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {req.requestItems.map((ri: any, idx: number) => {
                          const cat = ri.item.category || "ga";
                          return (
                            <TableRow key={ri.id} className="text-xs">
                              <TableCell className="text-center font-mono font-bold text-slate-400">{idx + 1}</TableCell>
                              <TableCell className="font-bold text-slate-900">{ri.item.name}</TableCell>
                              <TableCell className="text-center">
                                {cat === "purchasing" ? (
                                  <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-300 text-[10px] py-0.5 px-2 font-bold">
                                    Purchasing
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-300 text-[10px] py-0.5 px-2 font-bold">
                                    Tim GA
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-center text-slate-600">{ri.item.unit}</TableCell>
                              <TableCell className="text-right font-extrabold text-emerald-700">{ri.quantity} {ri.item.unit}</TableCell>
                              <TableCell className="text-slate-500">{ri.note || "-"}</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Sudah Diserahkan */}
      {activeTab === "completed" && (
        <div className="space-y-4">
          {filteredHandedOverList.length === 0 ? (
            <Card className="border border-slate-200/80 shadow-xs rounded-2xl bg-white">
              <CardContent className="p-12 text-center text-slate-500">
                Belum ada riwayat penyerahan barang yang cocok dengan kriteria filter.
              </CardContent>
            </Card>
          ) : (
            filteredHandedOverList.map((req) => (
              <Card key={req.id} className="border border-slate-200/80 shadow-sm rounded-2xl overflow-hidden bg-white">
                <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3.5 px-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-mono text-xs font-bold text-slate-600 bg-slate-100">
                        NGR-REQ-#{req.id}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-700">
                        {req.purpose || "Permintaan Barang Produksi"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold">
                        Barang Telah Diserahkan
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDirectPrint(req)}
                        className="text-xs rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-xs cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                        Cetak Form Resmi (PDF)
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="font-bold text-slate-400 uppercase">Pemohon:</span>
                      <p className="font-semibold text-slate-800">{req.requester.name}</p>
                    </div>
                    <div>
                      <span className="font-bold text-slate-400 uppercase">Diserahkan Oleh:</span>
                      <p className="font-semibold text-slate-900">
                        {req.handedOverByUser ? req.handedOverByUser.name : "Tim Logistik"}
                      </p>
                    </div>
                    <div>
                      <span className="font-bold text-slate-400 uppercase">Waktu Penyerahan:</span>
                      <p className="font-semibold text-slate-800">
                        {req.handedOverAt
                          ? new Date(req.handedOverAt).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }) + " WIB"
                          : "-"}
                      </p>
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50 text-[11px]">
                          <TableHead className="w-12 text-center font-bold">No</TableHead>
                          <TableHead className="font-bold">Nama Barang</TableHead>
                          <TableHead className="text-right font-bold">Jumlah Diminta</TableHead>
                          <TableHead className="text-right font-bold">Jumlah Diserahkan (Realisasi)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {req.requestItems.map((ri: any, idx: number) => {
                          const givenQty = ri.realizedQuantity ?? ri.quantity;
                          const isDiff = givenQty !== ri.quantity;
                          return (
                            <TableRow key={ri.id} className="text-xs">
                              <TableCell className="text-center font-mono font-bold text-slate-400">{idx + 1}</TableCell>
                              <TableCell className="font-bold text-slate-900">{ri.item.name}</TableCell>
                              <TableCell className="text-right font-semibold text-slate-600">{ri.quantity} {ri.item.unit}</TableCell>
                              <TableCell className="text-right font-extrabold text-emerald-700">
                                {givenQty} {ri.item.unit}
                                {isDiff && (
                                  <Badge variant="outline" className="ml-2 bg-amber-50 text-amber-800 border-amber-300 text-[10px] py-0 px-1.5">
                                    Penyesuaian
                                  </Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      </div>

      {/* Handover Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900 font-bold">
              <PackageCheck className="w-5 h-5 text-emerald-600" />
              Konfirmasi Penyerahan Barang Produksi
            </DialogTitle>
            <DialogDescription>
              Permintaan NGR-REQ-#{selectedRequest?.id} dari {selectedRequest?.requester.name}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleHandoverSubmit} className="space-y-4 py-2">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="font-bold text-slate-700 uppercase">Input Qty Realisasi Penyerahan:</span>
                <span className="text-[11px] text-amber-700 font-medium">Ubah nilai jika jumlah yang diserahkan berbeda</span>
              </div>
              <div className="space-y-2">
                {selectedRequest?.requestItems.map((ri: any) => (
                  <div key={ri.id} className="p-3 bg-white rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-900 text-sm">{ri.item.name}</p>
                      <p className="text-xs text-slate-500">
                        Diminta Leader: <strong className="text-slate-800 font-bold">{ri.quantity} {ri.item.unit}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 bg-emerald-50/60 p-1.5 rounded-lg border border-emerald-200/60">
                      <label className="text-[11px] font-bold text-emerald-900 uppercase">Qty Diserahkan:</label>
                      <Input
                        type="number"
                        min={0}
                        value={handoverQuantities[ri.id] ?? ri.quantity}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value) || 0);
                          setHandoverQuantities((prev) => ({ ...prev, [ri.id]: val }));
                        }}
                        className="w-20 h-8 text-center font-extrabold text-sm border-slate-300 rounded-md bg-white text-emerald-700 shadow-xs focus:ring-emerald-500"
                      />
                      <span className="text-xs text-emerald-800 font-semibold">{ri.item.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="handover-note" className="text-xs font-bold uppercase text-slate-500">
                Catatan Penyerahan (Opsional)
              </Label>
              <Textarea
                id="handover-note"
                placeholder="Contoh: Barang diserahkan sebagian karena keterbatasan persediaan..."
                value={handoverNote}
                onChange={(e) => setHandoverNote(e.target.value)}
                className="rounded-xl border-slate-200 text-sm min-h-[80px]"
              />
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Pengesahan Tanda Tangan Digital & Stok Masuk Produksi
              </p>
              <p>
                Dengan mengonfirmasi penyerahan ini, kuantitas realisasi di atas akan dicatat otomatis sebagai <strong>Stok Masuk (+)</strong> ke Gudang Produksi.
              </p>
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="rounded-xl border-slate-300 font-semibold"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                {isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Konfirmasi Penyerahan & TTD
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Formal A4 Document Layout for Print */}
      <div className="print-only">
        {printingRequest && <OfficialRequestPrintForm request={printingRequest} />}
      </div>
    </>
  );
}
