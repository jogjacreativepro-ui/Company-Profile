"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";

interface AdminShellProps {
  username: string;
  newLeadCount: number;
  children: ReactNode;
}

const SIDEBAR_STORAGE_KEY = "jcp_adm_sidebar_collapsed";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/leads", label: "Lead Konsultasi", icon: Inbox, exact: false, showBadge: true },
  { href: "/admin/projects", label: "Proyek Beranda", icon: FolderKanban, exact: false },
  { href: "/admin/services", label: "Layanan & Referensi", icon: Briefcase, exact: false },
  { href: "/admin/packages", label: "Skema & FAQ", icon: HelpCircle, exact: false },
  { href: "/admin/settings", label: "Pengaturan Bisnis", icon: Settings, exact: false },
] as const;

export function AdminShell({ username, newLeadCount, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1") {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage access restrictions in private contexts.
    }
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        mobileMenuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage write errors.
      }
      return next;
    });
  }

  function closeMobileSidebar() {
    setSidebarOpen(false);
    mobileMenuBtnRef.current?.focus();
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className={`adm-layout${collapsed ? " is-collapsed" : ""}`}>
      {sidebarOpen ? (
        <button
          type="button"
          className="adm-backdrop"
          aria-label="Tutup menu samping"
          onClick={closeMobileSidebar}
        />
      ) : null}

      <aside
        className={`adm-sidebar${sidebarOpen ? " is-open" : ""}${collapsed ? " is-collapsed" : ""}`}
        aria-label="Navigasi admin"
      >
        <div className="adm-sidebar-head">
          <button
            type="button"
            className="adm-collapse-btn"
            aria-expanded={!collapsed}
            aria-controls="adm-sidebar-nav"
            aria-label={collapsed ? "Perluas sidebar admin" : "Ciutkan sidebar ke tampilan ikon"}
            title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            onClick={toggleCollapsed}
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <Link href="/admin" className="adm-brand">
            <Image src="/logo.png" alt="JCPWebSolutions" width={42} height={26} />
            <span className="adm-brand-text">
              <strong>JCP</strong>Admin
            </span>
          </Link>

          <button
            type="button"
            className="adm-sidebar-close"
            aria-label="Tutup navigasi"
            onClick={closeMobileSidebar}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="adm-nav" id="adm-sidebar-nav" aria-label="Menu utama admin">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`adm-nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                data-tooltip={item.label}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="adm-nav-icon" size={19} aria-hidden="true" />
                <span className="adm-nav-label">{item.label}</span>
                {"showBadge" in item && item.showBadge && newLeadCount > 0 ? (
                  <span className="adm-nav-badge" aria-label={`${newLeadCount} lead baru`}>
                    {newLeadCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="adm-sidebar-foot">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="adm-nav-link adm-nav-subtle"
            data-tooltip="Buka Website Publik"
            title={collapsed ? "Buka Website Publik" : undefined}
          >
            <ExternalLink className="adm-nav-icon" size={18} aria-hidden="true" />
            <span className="adm-nav-label">Buka Website Publik</span>
          </a>

          <div className="adm-user-box">
            <div className="adm-user-meta" title={collapsed ? `${username} (Administrator)` : undefined}>
              <span className="adm-user-avatar" aria-hidden="true">
                {username.slice(0, 1).toUpperCase()}
              </span>
              <div className="adm-user-copy">
                <p className="adm-user-name">{username}</p>
                <p className="adm-user-role">Administrator</p>
              </div>
            </div>
            <button
              type="button"
              className="adm-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Keluar dari admin"
              data-tooltip="Keluar"
              title="Keluar"
            >
              <LogOut className="adm-nav-icon" size={17} aria-hidden="true" />
              <span className="adm-logout-label">Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="adm-content-col">
        <header className="adm-topbar">
          <button
            ref={mobileMenuBtnRef}
            type="button"
            className="adm-menu-btn"
            aria-label="Buka menu navigasi"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
            <span>Menu</span>
          </button>
          <span className="adm-topbar-title">Panel Admin JCPWebSolutions</span>
          <a href="/" target="_blank" rel="noreferrer" className="adm-topbar-link">
            <span>Lihat Web</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </header>

        <main className="adm-main" id="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
}
