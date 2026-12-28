import { getInitials } from "@/common/utils/getInitials";
import { useNavigate } from "react-router";
import { LogOut, Settings, Shield, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuItem,
  DropdownMenu,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

interface Props {
  onLogout: () => Promise<void>;
  isLoggingOut: boolean;
}

export default function UserMenu({ onLogout, isLoggingOut }: Props) {
  const navigate = useNavigate();
  const { data: user, isLoading } = useCurrentUser();
  if (isLoading || !user) return null;

  const initials = getInitials(user);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={`Open user menu for ${initials}, ${user.firstName} ${user.lastName}`}
          variant="ghost"
          className="flex h-11 min-w-11 items-center gap-2 rounded-xl px-2 sm:h-9 sm:min-w-9"
        >
          <Avatar aria-hidden="true" className="h-5 w-5">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>{" "}
          <span className="hidden max-w-24 truncate text-sm md:block">
            {user.firstName}
          </span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        {/* USER INFO */}
        <div className="px-3 py-2">
          <p className="text-sm font-medium">
            {user.lastName}, {user.firstName}
          </p>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => navigate("/profile")}>
          <User className="mr-2 h-4 w-4" />
          Profile
        </DropdownMenuItem>

        {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
          <DropdownMenuItem onClick={() => navigate("/users")}>
            <Shield className="mr-2 h-4 w-4" />
            Manage users
          </DropdownMenuItem>
        )}

        <DropdownMenuItem onClick={() => navigate("/settings")}>
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          disabled={isLoggingOut}
          onClick={() => void onLogout()}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          {isLoggingOut ? "Signing out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
