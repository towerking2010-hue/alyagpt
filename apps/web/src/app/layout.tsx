import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"Alya Study — Learn with confidence", description:"Your personal AI-powered learning space.", manifest:"/manifest.webmanifest" };
export const viewport: Viewport = { themeColor:"#202020", width:"device-width", initialScale:1 };
export default function RootLayout({ children }: Readonly<{children:React.ReactNode}>) {
 return <html lang="en"><body>{children}</body></html>;
}
