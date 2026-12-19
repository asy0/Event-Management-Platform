import Link from "next/link";
import { io } from "next/cache";
import { LogOut } from "lucide-react";
import { OrganizerAvatar } from "@/components/organizer-avatar";
import { LogoutButton } from "@/components/logout-button";
import { buttonVariants } from "@/components/ui/button";
import { currentOrganizer } from "@/lib/current";
import { getOrganizerAccount } from "@/services/organizer-service";
import { cn } from "cn";

export async function AccountNav() {
  await io();
  const session = await currentOrganizer();

  if (!session) {
    return (
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "ghost", size: "lg" }),
            "h-10 rounded-full px-2.5 text-sm sm:h-11 sm:px-4 sm:text-base",
          )}
        >
          Anmelden
        </Link>
        <Link
          href="/register"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 rounded-full px-3 text-sm sm:h-11 sm:px-5 sm:text-base",
          )}
        >
          <span className="sm:hidden">Anlegen</span>
          <span className="hidden sm:inline">Veranstaltung anlegen</span>
        </Link>
      </div>
    );
  }

  const organizer = await getOrganizerAccount(session.id);

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/dashboard"
        className={cn(
          buttonVariants({ variant: "ghost", size: "lg" }),
          "h-11 max-w-56 gap-2 truncate rounded-full border-transparent bg-transparent px-2.5 pr-3 text-base hover:bg-stone",
        )}
      >
        <OrganizerAvatar avatar={organizer.avatar} name={organizer.name} size="sm" />
        <span className="truncate">{organizer.name}</span>
      </Link>
      <LogoutButton
        className="h-11 gap-2 rounded-full px-3 text-base"
        icon={<LogOut className="size-4" />}
      />
    </div>
  );
}
