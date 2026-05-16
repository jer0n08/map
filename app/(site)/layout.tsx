import HeroNavbar from "@/components/scene/hero-navbar";
import FooterSection from "@/components/scene/sections/FooterSection";
import LenisProvider from "@/components/providers/lenis-provider";

export default function SiteLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <LenisProvider>
      <HeroNavbar />
      {children}
      <FooterSection />
      {modal}
    </LenisProvider>
  );
}
