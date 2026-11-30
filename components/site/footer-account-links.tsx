"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export interface FooterAccountLabels {
  login: string;
  register: string;
  profile: string;
  cart: string;
}

/**
 * Аккаунт в подвале — по состоянию сессии.
 *
 * Раньше «Аккаунт» и «Регистрация» показывались всем: вошедший человек мог
 * уйти обратно на форму регистрации. Теперь гость видит вход и регистрацию,
 * а вошедший — профиль и свою заявку.
 */
export function FooterAccountLinks({ labels }: { labels: FooterAccountLabels }) {
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const links = signedIn
    ? [
        { name: labels.profile, href: "/profile" },
        { name: labels.cart, href: "/cart" },
      ]
    : [
        { name: labels.login, href: "/login" },
        { name: labels.register, href: "/signup" },
      ];

  return (
    <>
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="transition-colors duration-[var(--pip-motion-hover)] hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {link.name}
          </Link>
        </li>
      ))}
    </>
  );
}
