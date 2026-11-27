import type { Metadata } from "next";
import { Manrope, Syne } from "next/font/google";

import { siteUrl } from "@/lib/site";
import "./globals.css";

const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });
const display = Syne({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Rachid | Software Engineer & Game Developer",
    template: "%s · Rachid",
  },
  description:
    "Portfolio of Abdoul Rachid Lengane, multidisciplinary software engineer, full stack developer, and Unity and Unreal Engine developer.",
  applicationName: "Rachid Portfolio",
};

const themeScript = `
try {
  var stored = localStorage.getItem("theme");
  var theme = stored === "light" ? "light" : "dark";
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.classList.add(theme);
  document.documentElement.style.colorScheme = theme;
} catch (error) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} dark`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
