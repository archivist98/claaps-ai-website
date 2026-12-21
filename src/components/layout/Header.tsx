'use client';

import { ThemeToggle } from './ThemeToggle';
import Link from 'next/link';
import { openDialog } from '@/components/ui/dialog';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { LogoLink } from '@/components/brand/Logo';
import { ButtonLink, buttonClass } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import { contactHref, demoHref, primaryNav } from '@/content/site';

export interface HeaderCapability {
  id: string;
  name: string;
}

function isActive(pathname: string, href: string) {
  const path = href.split('?')[0] ?? href;
  return pathname === path || pathname.startsWith(path);
}

export function Header({ capabilities }: { capabilities: HeaderCapability[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-surface transition-[border-color,box-shadow] duration-(--duration-base)',
        scrolled ? 'border-line shadow-[0_10px_24px_-20px_rgb(42_55_43/0.4)]' : 'border-line',
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-page items-center gap-2 px-5 sm:px-8 lg:h-[4.5rem] lg:px-10">
        <LogoLink height={36} priority className="-ml-1" />

        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {primaryNav.map((item) => (
              <li key={item.href}>
                {item.href === '/capabilities/' ? (
                  <CapabilityMenu
                    capabilities={capabilities}
                    active={isActive(pathname, item.href)}
                    pathname={pathname}
                  />
                ) : (
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                    className={navLinkClass(isActive(pathname, item.href))}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link
            href={contactHref}
            className="group hidden min-h-11 items-center rounded-full px-3 text-small font-semibold text-steel-900 xl:inline-flex"
          >
            <span className="link-grow">Talk to Our Team</span>
          </Link>
          <ButtonLink
            href={demoHref}
            aria-current={pathname === '/contact/' ? 'page' : undefined}
            size="sm"
            className="sm:min-h-11 sm:px-5 aria-[current=page]:underline"
          >
            {/* Narrow phones show "Demo"; the full label stays in the accessible name. */}
            <span>
              <span className="max-[374px]:sr-only">Request a </span>Demo
            </span>
          </ButtonLink>
          <MobileMenu capabilities={capabilities} pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

function navLinkClass(active: boolean) {
  return cn(
    'relative inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 text-small font-semibold whitespace-nowrap transition-colors duration-(--duration-base) hover:bg-steel-50',
    active ? 'text-steel-900' : 'text-ink hover:text-steel-900',
    active &&
      'after:absolute after:right-3 after:bottom-1 after:left-3 after:h-0.5 after:rounded-full after:bg-steel-900',
  );
}

function CapabilityMenu({
  capabilities,
  active,
  pathname,
}: {
  capabilities: HeaderCapability[];
  active: boolean;
  pathname: string;
}) {
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close when the route changes.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-current={active ? 'page' : undefined}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={navLinkClass(active)}
      >
        Capabilities
        <Icon
          name="chevron-down"
          size={16}
          className={cn(
            'transition-transform duration-(--duration-base) ease-(--ease-out-expo)',
            open && 'rotate-180',
          )}
        />
      </button>
      <div
        id={panelId}
        data-open={open}
        className="menu-panel absolute top-[calc(100%+0.75rem)] left-[-4rem] max-h-[calc(100dvh-6rem)] w-72 overflow-y-auto rounded-xl border border-line bg-surface p-3 shadow-lift"
      >
        <ul className="cap-menu">
          {capabilities.map((capability) => (
            <li key={capability.id}>
              <Link
                href={`/capabilities/${capability.id}/`}
                onClick={() => setOpen(false)}
                aria-current={pathname === `/capabilities/${capability.id}/` ? 'page' : undefined}
                className="flex min-h-11 items-center rounded-sm px-3 transition-colors duration-(--duration-base) hover:bg-steel-50 aria-[current=page]:bg-steel-50"
              >
                <span className="font-display text-[1rem] font-semibold [font-stretch:106%] text-steel-900">
                  {capability.name}
                </span>
              </Link>
            </li>
          ))}
          <li className="flex">
            <Link
              href="/capabilities/"
              aria-current={pathname === '/capabilities/' ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className="group flex w-full items-center gap-2 min-h-12 border-t border-line px-3 text-small font-semibold text-steel-900 transition-colors duration-(--duration-base) hover:bg-steel-50"
            >
              Explore 7 capabilities
              <Icon
                name="arrow-right"
                size={16}
                className="transition-transform duration-(--duration-base) group-hover:translate-x-[3px]"
              />
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

function MobileMenu({
  capabilities,
  pathname,
}: {
  capabilities: HeaderCapability[];
  pathname: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();

  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setOpen(false);
      buttonRef.current?.focus();
    };
    const desktop = window.matchMedia('(min-width:64rem)');
    const onResize = () => {
      if (desktop.matches) dialog.close();
    };
    desktop.addEventListener('change', onResize);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('close', onClose);
      desktop.removeEventListener('change', onResize);
    };
  }, []);

  // Close when a link inside the menu changes the route.
  useEffect(() => {
    close();
  }, [pathname, close]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-full text-steel-900 transition-colors hover:bg-steel-50 lg:hidden"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          openDialog(dialogRef.current);
          setOpen(true);
        }}
      >
        <Icon name="menu" size={24} />
        <span className="sr-only">Open menu</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="menu-sheet fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-surface p-0 text-ink backdrop:bg-transparent lg:hidden"
      >
        <div className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-surface px-5 sm:px-8">
          <LogoLink height={36} className="-ml-1" />
          <h2 id={titleId} className="sr-only">
            Menu
          </h2>
          <button
            type="button"
            onClick={close}
            className="inline-flex size-11 items-center justify-center rounded-full text-steel-900 hover:bg-steel-50"
          >
            <Icon name="close" size={24} />
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        <nav aria-label="Main" className="px-5 pt-2 pb-10 sm:px-8">
          <ul className="divide-y divide-line border-b border-line">
            {primaryNav.map((item) => (
              <li key={item.href}>
                {item.href === '/capabilities/' ? (
                  <span className="block pt-3 pb-1 font-semibold">Capabilities</span>
                ) : (
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                    className="group flex min-h-14 items-center justify-between font-display text-[1.3125rem] font-semibold [font-stretch:108%] text-steel-900 aria-[current=page]:text-red-700"
                  >
                    {item.label}
                    <Icon
                      name="arrow-right"
                      size={20}
                      className="text-ink-muted transition-transform duration-(--duration-base) group-hover:translate-x-[3px]"
                    />
                  </Link>
                )}
                {item.href === '/capabilities/' && (
                  <ul className="mb-3 grid gap-0.5 sm:grid-cols-2">
                    {capabilities.map((capability) => (
                      <li key={capability.id}>
                        <Link
                          href={`/capabilities/${capability.id}/`}
                          onClick={close}
                          aria-current={
                            pathname === `/capabilities/${capability.id}/` ? 'page' : undefined
                          }
                          className="flex min-h-11 items-center gap-2.5 text-small text-ink hover:text-steel-900 aria-[current=page]:underline"
                        >
                          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-red-600" />
                          {capability.name}
                        </Link>
                      </li>
                    ))}
                    <li className="sm:col-span-2">
                      <Link
                        href="/capabilities/"
                        aria-current={pathname === '/capabilities/' ? 'page' : undefined}
                        onClick={close}
                        className="flex min-h-11 items-center gap-2 text-small text-steel-900 font-semibold"
                      >
                        Explore 7 capabilities <Icon name="arrow-right" size={16} />
                      </Link>
                    </li>
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link href={demoHref} onClick={close} className={buttonClass('primary', 'lg')}>
              Request a Demo
            </Link>
            <Link href={contactHref} onClick={close} className={buttonClass('secondary', 'lg')}>
              Talk to Our Team
            </Link>
          </div>
        </nav>
      </dialog>
    </>
  );
}
