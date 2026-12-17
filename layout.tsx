import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Planner Inteligente",
  description: "Seu assistente pessoal de demandas",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
