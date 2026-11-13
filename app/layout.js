import "./globals.css";

export const metadata = {
  title: "TabNews AI · Em construção",
  description:
    "Estamos neste exato momento reconstruindo o TabNews, um lugar na internet para quem trabalha com tecnologia e precisa consumir conteúdos com valor concreto.",
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon-light.png",
  },
};

export const viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
