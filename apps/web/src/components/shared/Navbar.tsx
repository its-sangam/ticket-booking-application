import { Link } from "@tanstack/react-router"
import { PageContainer } from "./PageContainer"

export function Navbar() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background">
            <PageContainer>
                <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between">
                    <Link to="/" className="text-xl font-bold">
                        BookingApp
                    </Link>
                </nav>
            </PageContainer>
        </header>
    )
}