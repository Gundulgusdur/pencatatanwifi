import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const packages = await prisma.package.findMany({
    include: { _count: { select: { customers: true } } },
  });
  console.log(
    "PAKET:",
    packages.map((p) => `${p.packageName} (${p._count.customers} pelanggan)`)
  );

  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const invoiceIncome = await prisma.invoice.aggregate({
    where: { status: "paid", paidAt: { gte: start, lt: end } },
    _sum: { amount: true },
    _count: true,
  });

  const expense = await prisma.transaction.aggregate({
    where: { type: "expense", transactionDate: { gte: start, lt: end } },
    _sum: { amount: true },
  });

  console.log("PEMASUKAN TAGIHAN bulan ini:", invoiceIncome);
  console.log("PENGELUARAN bulan ini:", expense);

  // Uji tulis lalu hapus agar tidak meninggalkan data sampah.
  const created = await prisma.transaction.create({
    data: {
      type: "expense",
      category: "Listrik",
      description: "uji otomatis",
      amount: 12345,
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 13),
    },
  });
  console.log("INSERT OK:", created.id, created.transactionDate.toISOString());

  const found = await prisma.transaction.findMany({
    where: { transactionDate: { gte: start, lt: end } },
  });
  console.log("TERBACA di rentang bulan:", found.length, "baris");

  await prisma.transaction.delete({ where: { id: created.id } });
  console.log("DELETE OK");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
