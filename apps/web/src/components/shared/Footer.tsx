import { Link } from "@tanstack/react-router";
import { PageContainer } from "./PageContainer";

export function Footer() {
    return (
        <footer className="border-t">
            <PageContainer>
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
                <p className="text-sm text-muted-foreground">
                    © {new Date().getFullYear()} BookingApp. All rights reserved.
                </p>

                <div className="flex gap-6 text-sm text-muted-foreground">
                    <Link to="/" className="text-sm font-medium">
                        Privacy
                    </Link>
                    <Link to="/" className="text-sm font-medium">
                        Terms
                    </Link>
                    <Link to="/" className="text-sm font-medium">
                        Contact
                    </Link>
                </div>
            </div>
            </PageContainer>
        </footer>
    )
}