import { db } from "./index";
import * as schema from "./schema";
import { auth } from "../lib/auth";
import { ne, eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...\n");

  // 0. Safety check: Protect existing production data
  const existingUsers = await db.select({ id: schema.users.id }).from(schema.users).limit(1);
  if (existingUsers.length > 0) {
    console.log("🛡️ Data lama terdeteksi di database! Seeding dibatalkan otomatis untuk melindungi data yang ada.");
    process.exit(0);
  }

  // 1. Clear items, requests, movements, notifications
  try {
    await db.delete(schema.requestItems);
    await db.delete(schema.stockMovements);
    await db.delete(schema.notifications);
    await db.delete(schema.requests);
    await db.delete(schema.items);
    console.log("🗑️  Semua data barang, permintaan, dan pergerakan stok berhasil dihapus.");
  } catch (err: any) {
    console.log("⚠️ Error clearing items tables:", err?.message || err);
  }

  // 2. Clear all users, sessions, accounts
  try {
    await db.delete(schema.sessions);
    await db.delete(schema.accounts);
    await db.delete(schema.users);
    console.log("🗑️  Semua user, sesi, dan akun berhasil dibersihkan.");
  } catch (err: any) {
    console.log("⚠️ Error deleting users:", err?.message || err);
  }

  // 3. Define initial users with NIK and password equal to NIK
  const initialUsers: {
    name: string;
    nik: string;
    email: string;
    password: string;
    role: "leader" | "supervisor" | "plant_manager" | "ga" | "purchasing";
  }[] = [
    {
      name: "Tim Leader",
      nik: "800004",
      email: "800004@unindo.co.id",
      password: "800004",
      role: "leader",
    },
    {
      name: "Tim Supervisor",
      nik: "800005",
      email: "800005@unindo.co.id",
      password: "800005",
      role: "supervisor",
    },
    {
      name: "Abdul Rahman Jamil",
      nik: "800001",
      email: "800001@unindo.co.id",
      password: "800001",
      role: "plant_manager",
    },
    {
      name: "Tim General Affair",
      nik: "800002",
      email: "800002@unindo.co.id",
      password: "800002",
      role: "ga",
    },
    {
      name: "Tim Purchasing",
      nik: "800003",
      email: "800003@unindo.co.id",
      password: "800003",
      role: "purchasing",
    },
  ];

  for (const u of initialUsers) {
    try {
      const res = await auth.api.signUpEmail({
        body: {
          name: u.name,
          email: u.email,
          password: u.password,
          role: u.role,
          nik: u.nik,
        },
      });

      if (res?.user) {
        await db
          .update(schema.users)
          .set({
            nik: u.nik,
            username: u.nik,
            updatedAt: new Date(),
          })
          .where(eq(schema.users.id, res.user.id));
      }
      console.log(`✅ User created: ${u.name} (NIK: ${u.nik}, Role: ${u.role})`);
    } catch (error: any) {
      console.log(`⚠️  Failed to create user: ${u.nik} (${u.name})`, error?.message || "");
    }
  }

  // 4. Seed initial sample items / products
  const initialItems: { name: string; unit: string; stock: number; category: "ga" | "purchasing" }[] = [
    { name: "Sarung Tangan Karet Latex", unit: "Box", stock: 100, category: "ga" },
    { name: "Masker Medis 3-Ply", unit: "Box", stock: 150, category: "ga" },
    { name: "Kacamata Safety Bening", unit: "Pcs", stock: 50, category: "ga" },
    { name: "Sepatu Safety Boot", unit: "Pasang", stock: 30, category: "ga" },
    { name: "Helm Safety Industri", unit: "Pcs", stock: 25, category: "ga" },
    { name: "Lakban Bening 2 Inch", unit: "Roll", stock: 200, category: "purchasing" },
    { name: "Majun Katun Clean", unit: "Kg", stock: 80, category: "purchasing" },
    { name: "Spidol Permanent Hitam", unit: "Pcs", stock: 120, category: "ga" },
  ];

  for (const item of initialItems) {
    await db.insert(schema.items).values({
      name: item.name,
      unit: item.unit,
      category: item.category,
      stock: item.stock,
      isActive: true,
      createdAt: new Date(),
    });
    console.log(`📦 Item created: ${item.name} (${item.stock} ${item.unit}) [${item.category.toUpperCase()}]`);
  }

  console.log("\n✅ Seeding complete!");
  console.log("\n📋 Account Credentials (NIK / Password):");
  console.log("   Tim Leader    : 800004 / 800004");
  console.log("   Tim Supervisor: 800005 / 800005");
  console.log("   Plant Manager : 800001 / 800001");
  console.log("   Tim GA        : 800002 / 800002");
  console.log("   Purchasing    : 800003 / 800003");

  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed error:", err);
  process.exit(1);
});

