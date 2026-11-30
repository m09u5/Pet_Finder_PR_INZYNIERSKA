import clsx from "clsx";
import { USER_ROLE_LABELS } from "@/components/profile/shared/profile.utils";
import type { ProfileSectionProps } from "@/components/profile/shared/profile.types";
import { cardClass, mutedTextClass, statusBadgeClass } from "@/styles/theme";

export function ProfileHeader({ user }: ProfileSectionProps) {
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  return (
    <header className={clsx(cardClass, "flex flex-wrap items-center gap-5")}>
      <div
        aria-hidden
        className="w-20 h-20 shrink-0 rounded-full bg-emerald-600 text-white text-2xl font-semibold flex items-center justify-center"
      >
        {initials}
      </div>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold text-gray-900 break-words">
          {user.firstName} {user.lastName}
        </h1>
        <p className={clsx(mutedTextClass, "break-all")}>{user.email}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className={clsx(statusBadgeClass, "bg-emerald-100 text-emerald-800")}>
            {USER_ROLE_LABELS[user.role]}
          </span>
          <span
            className={clsx(
              statusBadgeClass,
              user.emailVerified ? "bg-gray-100 text-gray-700" : "bg-amber-100 text-amber-800",
            )}
          >
            {user.emailVerified ? "E-mail potwierdzony" : "E-mail niepotwierdzony"}
          </span>
        </div>
      </div>
    </header>
  );
}
