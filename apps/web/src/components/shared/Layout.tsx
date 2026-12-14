import { Outlet } from "@tanstack/react-router"

import { Navbar } from "./Navbar"
import { Footer } from "./Footer"
import { PageContainer } from "./PageContainer"

export function Layout() {
    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
                <PageContainer>
                    <Outlet />
                </PageContainer>
            </main>
            <Footer />
        </div>
    )
}