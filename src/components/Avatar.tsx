import type { User } from "@/types";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function Avatar({ user, size = 32 }: { user: Pick<User, "name" | "avatarUrl">; size?: number }) {
  if (user.avatarUrl) {
    return <img src={user.avatarUrl} alt="" width={size} height={size} className="rounded-circle" />;
  }
  return (
    <span className="avatar" style={{ width: size, height: size }} aria-hidden="true">
      {initials(user.name)}
    </span>
  );
}
