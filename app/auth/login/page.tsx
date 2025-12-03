import LoginForm from "@/components/auth/LoginForm";
import { Footer } from "@/components/layout/Footer";

export default function LoginPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[url('https://images.unsplash.com/photo-1505576399279-565b52d4ac71?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat">
            {/* Overlay for better readability */}
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-0"></div>

            <main className="flex-grow flex items-center justify-center p-4 relative z-10">
                <LoginForm />
            </main>

            <div className="relative z-10">
                <Footer />
            </div>
        </div>
    );
}
