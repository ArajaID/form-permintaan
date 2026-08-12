"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export function PrintButton({ status }: { status: string }) {
  const searchParams = useSearchParams();
  const isPrintable = status !== "ditolak";
  const isHandedOver = status === "diserahkan";

  useEffect(() => {
    if (searchParams.get("print") === "true" && isPrintable) {
      const timer = setTimeout(() => {
        window.print();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [searchParams, isPrintable]);

  if (!isPrintable) {
    return null;
  }

  return (
    <Button
      onClick={() => window.print()}
      className={`no-print font-bold shadow-md cursor-pointer px-4 ${
        isHandedOver
          ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20"
          : "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20"
      }`}
    >
      <Printer className="w-4 h-4 mr-2" />
      {isHandedOver
        ? "Cetak Form Resmi A4 (Lengkap TTD)"
        : "Cetak Draft Form (Tanpa TTD GA/Purchasing)"}
    </Button>
  );
}
