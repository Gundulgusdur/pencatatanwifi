"use client";

/**
 * Grafik Tren Pendapatan 6 bulan (PRD §3.1) — Chart.js via react-chartjs-2.
 * Dipakai di Dashboard; data dikirim dari server action getRevenueChart().
 */
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type ChartOptions,
  type TooltipItem,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type Datum = { period: string; revenue: number };

export default function RevenueChart({ data }: { data: Datum[] }) {
  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: TooltipItem<"bar">) =>
            `Rp ${Number(ctx.parsed.y).toLocaleString("id-ID")}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { callback: (value) => `Rp ${value}` },
      },
    },
  };

  return (
    <Bar
      data={{
        labels: data.map((d) => d.period),
        datasets: [
          {
            label: "Pendapatan (Rp)",
            data: data.map((d) => d.revenue),
            backgroundColor: "rgba(13, 110, 253, 0.7)",
            borderColor: "#0d6efd",
            borderWidth: 0,
            borderRadius: 6,
          },
        ],
      }}
      options={options}
    />
  );
}
