import Navbar from "@/components/Navbar";
import { ColorSchemeScript, MantineProvider, createTheme } from "@mantine/core";
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import type { Metadata } from "next";
import { Delius_Swash_Caps } from "next/font/google";
import "./globals.css";

const theme = createTheme({
  /** Put your mantine theme override here */
  fontFamily: "Delius Swash Caps"
});

const delius = Delius_Swash_Caps({
  variable: "--font-delius",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Date with BIBI",
  description: "Let's plan beautiful dates, BIBI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
      </head>
      <body className={`${delius.className} antialiased min-h-screen flex flex-col`}>
        <MantineProvider theme={theme}>
          <Navbar />
          <main className="flex flex-col flex-1 pt-16">
            {children}
          </main>
        </MantineProvider>
      </body>
    </html>
  );
}
