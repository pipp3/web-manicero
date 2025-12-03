import ProtectedRoute from '@/components/ProtectedRoute';

export default function DashboardRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <ProtectedRoute>{children}</ProtectedRoute>;
}
