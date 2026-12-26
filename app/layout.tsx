import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Arena Cards",description:"Crie cartinhas e avalie seus amigos em campo."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}
