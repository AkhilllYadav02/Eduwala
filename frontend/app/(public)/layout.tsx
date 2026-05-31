import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { CounsellingPopup } from "@/components/marketing/CounsellingPopup";

export default function PublicLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="relative flex min-h-screen flex-col">
            <GoogleAnalytics />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CounsellingPopup />
        </div>
    );
}
