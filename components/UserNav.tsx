"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { auth, db } from "@/utils/firebase/config";
import { signOut, User } from "firebase/auth";
import { clearSession } from "@/utils/firebase/auth";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { MessageSquare } from "lucide-react";

export function UserNav({ user }: { user: User }) {
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);

  // Live unread-message count for this user
  useEffect(() => {
    if (!user) { setUnreadCount(0); return; }
    const q = query(
      collection(db, "conversations"),
      where("participantIds", "array-contains", user.uid)
    );
    const unsub = onSnapshot(q, (snap) => {
      let total = 0;
      snap.docs.forEach((d) => {
        total += d.data().unreadCount?.[user.uid] ?? 0;
      });
      setUnreadCount(total);
    });
    return () => unsub();
  }, [user]);

  const handleSignOut = async () => {
    await signOut(auth);
    await clearSession();
    router.push("/");
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage
              src={user.photoURL || undefined}
              alt={user.email || "User avatar"}
            />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {user.displayName
                ? user.displayName[0].toUpperCase()
                : user.email
                  ? user.email[0].toUpperCase()
                  : "U"}
            </AvatarFallback>
          </Avatar>
          {/* Unread indicator dot on the avatar */}
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-primary border-2 border-white dark:border-slate-950" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {user.displayName || "My Account"}
            </p>
            <p className="text-xs leading-none text-muted-foreground truncate">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push("/messages")} className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              Messages
            </span>
            {unreadCount > 0 && (
              <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push("/profile")}>
            My Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push("/profile/my-listings")}>
            My Listings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push("/profile/saved-properties")}>
            Saved Properties
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push("/properties/create")}>
            + List a Property
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
