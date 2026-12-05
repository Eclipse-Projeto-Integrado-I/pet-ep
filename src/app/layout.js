import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "PET-EP Gamifica",
  description: "Gamificação do PET Engenharia de Produção — UFC",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-pet-cinza-claro font-sans text-pet-escuro">
        {children}
      </body>
    </html>
  );
}