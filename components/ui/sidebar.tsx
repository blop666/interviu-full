"use client";

import * as React from "react";
import Link from "next/link";
import {
  NavArrowRight,
  SidebarCollapse,
  SidebarExpand,
} from "iconoir-react";
import { cn } from "@/lib/utils";

/* ─── Types ─────────────────────────────────────────────────── */

export type SidebarVariant =
  | "default"
  | "collapsible"
  | "icon-rail"
  | "floating"
  | "resizable";

export interface SidebarProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  variant?: SidebarVariant;
  /** Controlled collapsed state (collapsible variant). */
  collapsed?: boolean;
  /** Initial collapsed state (uncontrolled). Default false. */
  defaultCollapsed?: boolean;
  /** Called when collapsed state changes. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Width in px when expanded. Default 244. */
  width?: number;
  /** Width in px when collapsed (icon-rail / collapsed collapsible). Default 68. */
  collapsedWidth?: number;
  /** Minimum width for resizable variant. Default 180. */
  minWidth?: number;
  /** Maximum width for resizable variant. Default 400. */
  maxWidth?: number;
  /** Accessible label for the navigation landmark. */
  "aria-label"?: string;
  children: React.ReactNode;
}

export type SidebarHeaderProps = React.HTMLAttributes<HTMLDivElement>;

export type SidebarNavProps = React.HTMLAttributes<HTMLDivElement>;

export interface SidebarSectionProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Section heading. Fades out when the sidebar is collapsed. */
  label?: string;
}

export interface SidebarItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon shown in both expanded and collapsed states. */
  icon?: React.ReactNode;
  /** Marks the item as the current route. */
  active?: boolean;
  /** Renders as a link when provided. */
  href?: string;
  /** Opens in a new tab. */
  external?: boolean;
  /** Badge / count shown after the label. */
  badge?: React.ReactNode;
}

export interface SidebarNestedProps {
  /** Icon for the nested group trigger. */
  icon?: React.ReactNode;
  /** Label for the nested group. */
  label: string;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state. Default false. */
  defaultOpen?: boolean;
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Marks the group as containing the active item. */
  active?: boolean;
  children: React.ReactNode;
}

export type SidebarFooterProps = React.HTMLAttributes<HTMLDivElement>;

export interface SidebarToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  children?:
    | React.ReactNode
    | ((state: { collapsed: boolean }) => React.ReactNode);
  /** Standalone: pass collapsed state when used outside a collapsible <Sidebar>. */
  collapsed?: boolean;
  /** Standalone: called when toggled. */
  onToggle?: () => void;
}

/* ─── Context ───────────────────────────────────────────────── */

type SidebarContextValue = {
  variant: SidebarVariant;
  collapsed: boolean;
  toggleCollapsed: () => void;
  navId: string;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

function useSidebarContext() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) {
    throw new Error("Sidebar compound components must be used within <Sidebar>");
  }
  return ctx;
}

/**
 * Reads the current sidebar state so header/footer content can adapt to collapsed state.
 */
export function useSidebar(): {
  variant: SidebarVariant;
  collapsed: boolean;
  toggleCollapsed: () => void;
} {
  const { variant, collapsed, toggleCollapsed } = useSidebarContext();
  return { variant, collapsed, toggleCollapsed };
}

/* ─── Resizable width hook ──────────────────────────────────── */

function useResizableWidth(initial: number, min: number, max: number) {
  const [width, setWidth] = React.useState(initial);
  const [isDragging, setIsDragging] = React.useState(false);
  const dragState = React.useRef<{ startX: number; startWidth: number } | null>(
    null,
  );

  const clamp = React.useCallback(
    (value: number) => Math.min(max, Math.max(min, value)),
    [min, max],
  );

  const onPointerDown = React.useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      dragState.current = { startX: e.clientX, startWidth: width };
      setIsDragging(true);
    },
    [width],
  );

  React.useEffect(() => {
    if (!isDragging) return;

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState.current) return;
      const delta = e.clientX - dragState.current.startX;
      setWidth(clamp(dragState.current.startWidth + delta));
    };

    const onPointerUp = () => {
      dragState.current = null;
      setIsDragging(false);
    };

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
    };
  }, [isDragging, clamp]);

  const onKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 48 : 16;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setWidth((w) => clamp(w - step));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setWidth((w) => clamp(w + step));
      } else if (e.key === "Home") {
        e.preventDefault();
        setWidth(min);
      } else if (e.key === "End") {
        e.preventDefault();
        setWidth(max);
      }
    },
    [clamp, min, max],
  );

  const reset = React.useCallback(() => setWidth(initial), [initial]);

  return { width, isDragging, onPointerDown, onKeyDown, reset };
}

/* ─── Shared item styling ───────────────────────────────────── */

const itemBaseClasses = cn(
  "group/sidebar-item relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2",
  "text-[13.5px] font-medium leading-none outline-none select-none whitespace-nowrap",
  "transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--sidebar-ring,rgba(255,255,255,0.45))] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sidebar-bg,var(--color-on-surface))]",
  "disabled:pointer-events-none disabled:opacity-40",
);

const itemInactiveClasses = cn(
  "text-[var(--sidebar-muted,rgba(255,255,255,0.72))]",
  "hover:text-[var(--sidebar-fg,#ffffff)]",
  "hover:bg-[var(--sidebar-hover-bg,rgba(255,255,255,0.08))]",
);

const itemActiveClasses =
  "text-[var(--sidebar-active-fg,#ffffff)] bg-[var(--sidebar-active-bg,var(--color-primary))] shadow-sm";

/* ─── <Sidebar> ─────────────────────────────────────────────── */

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  (
    {
      variant = "default",
      collapsed: controlledCollapsed,
      defaultCollapsed = false,
      onCollapsedChange,
      width: widthProp = 244,
      collapsedWidth = 68,
      minWidth = 180,
      maxWidth = 400,
      className,
      children,
      "aria-label": ariaLabel = "Navigasi utama",
      style,
      ...props
    },
    ref,
  ) => {
    const reactId = React.useId();
    const isCollapsible = variant === "collapsible";
    const isIconRail = variant === "icon-rail";
    const isResizable = variant === "resizable";

    const [internalCollapsed, setInternalCollapsed] =
      React.useState(defaultCollapsed);
    const isControlled = controlledCollapsed !== undefined;
    const collapsed = isIconRail
      ? true
      : isCollapsible
        ? isControlled
          ? controlledCollapsed
          : internalCollapsed
        : false;

    const toggleCollapsed = React.useCallback(() => {
      if (!isCollapsible) return;
      const next = !collapsed;
      if (!isControlled) setInternalCollapsed(next);
      onCollapsedChange?.(next);
    }, [isCollapsible, collapsed, isControlled, onCollapsedChange]);

    const resize = useResizableWidth(widthProp, minWidth, maxWidth);

    const effectiveWidth = collapsed
      ? collapsedWidth
      : isResizable
        ? resize.width
        : widthProp;

    const ctx = React.useMemo<SidebarContextValue>(
      () => ({
        variant,
        collapsed,
        toggleCollapsed,
        navId: `sidebar-${reactId}`,
      }),
      [variant, collapsed, toggleCollapsed, reactId],
    );

    return (
      <SidebarContext.Provider value={ctx}>
        <nav
          ref={ref}
          aria-label={ariaLabel}
          data-slot="sidebar"
          data-variant={variant}
          data-collapsed={collapsed ? "true" : "false"}
          data-dragging={resize.isDragging ? "true" : undefined}
          style={{
            ...style,
            width: effectiveWidth,
            flexShrink: 0,
            transition: resize.isDragging
              ? "none"
              : "width 240ms cubic-bezier(0.23,1,0.32,1)",
          }}
          className={cn(
            "relative isolate flex h-full flex-col overflow-hidden",
            "bg-[var(--sidebar-bg,var(--color-on-surface))] text-[var(--sidebar-fg,#ffffff)]",
            variant === "floating"
              ? "m-3 h-[calc(100%-1.5rem)] rounded-2xl border border-[var(--sidebar-border,rgba(255,255,255,0.1))] shadow-lg"
              : "border-r border-[var(--sidebar-border,rgba(255,255,255,0.1))]",
            resize.isDragging && "select-none",
            className,
          )}
          {...props}
        >
          {children}
          {isResizable && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Ubah lebar sidebar"
              aria-valuemin={minWidth}
              aria-valuemax={maxWidth}
              aria-valuenow={Math.round(resize.width)}
              data-slot="sidebar-resize-handle"
              onPointerDown={resize.onPointerDown}
              onKeyDown={resize.onKeyDown}
              onDoubleClick={resize.reset}
              className={cn(
                "absolute inset-y-0 right-0 z-20 w-1.5 cursor-col-resize outline-none",
                "after:absolute after:inset-y-0 after:right-0 after:w-[2px] after:bg-transparent after:transition-colors after:duration-150",
                "hover:after:bg-white/25 focus-visible:after:bg-white/35",
                resize.isDragging && "after:bg-white/40",
              )}
            />
          )}
        </nav>
      </SidebarContext.Provider>
    );
  },
);
Sidebar.displayName = "Sidebar";

/* ─── <SidebarHeader> ───────────────────────────────────────── */

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  SidebarHeaderProps
>(({ className, children, onClick, ...props }, ref) => {
  const { collapsed, variant, toggleCollapsed } = useSidebarContext();
  const isCollapsible = variant === "collapsible";

  const visibleChildren = collapsed
    ? React.Children.toArray(children).filter(
        (child) =>
          !(React.isValidElement(child) && child.type === SidebarToggle),
      )
    : children;

  return (
    <div
      ref={ref}
      data-slot="sidebar-header"
      data-collapsed={collapsed ? "true" : "false"}
      role={collapsed && isCollapsible ? "button" : undefined}
      tabIndex={collapsed && isCollapsible ? 0 : undefined}
      aria-label={collapsed && isCollapsible ? "Perluas sidebar" : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (collapsed && isCollapsible) toggleCollapsed();
      }}
      onKeyDown={(e) => {
        if (
          collapsed &&
          isCollapsible &&
          (e.key === "Enter" || e.key === " ")
        ) {
          e.preventDefault();
          toggleCollapsed();
        }
      }}
      className={cn(
        "flex shrink-0 items-center",
        collapsed
          ? cn(
              "flex-col justify-center gap-2 px-0 py-3.5",
              isCollapsible &&
                "cursor-pointer select-none rounded-xl outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/50",
            )
          : "h-[56px] gap-2.5 px-4",
        className,
      )}
      {...props}
    >
      {visibleChildren}
    </div>
  );
});
SidebarHeader.displayName = "SidebarHeader";

/* ─── <SidebarNav> ──────────────────────────────────────────── */

export const SidebarNav = React.forwardRef<HTMLDivElement, SidebarNavProps>(
  ({ className, children, ...props }, ref) => {
    const { navId } = useSidebarContext();
    return (
      <div
        ref={ref}
        id={navId}
        data-slot="sidebar-nav"
        className={cn(
          "custom-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain py-2",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
SidebarNav.displayName = "SidebarNav";

/* ─── <SidebarSection> ──────────────────────────────────────── */

export const SidebarSection = React.forwardRef<
  HTMLDivElement,
  SidebarSectionProps
>(({ className, label, children, ...props }, ref) => {
  const { collapsed } = useSidebarContext();
  return (
    <div
      ref={ref}
      data-slot="sidebar-section"
      role="group"
      aria-label={label}
      className={cn("py-1.5", className)}
      {...props}
    >
      {label && !collapsed && (
        <div className="flex h-6 items-end px-4 pb-1.5">
          <span className="whitespace-nowrap text-[10.5px] font-medium uppercase leading-none tracking-[0.08em] text-[var(--sidebar-section-fg,rgba(255,255,255,0.48))]">
            {label}
          </span>
        </div>
      )}
      <div className={cn("flex flex-col gap-1", collapsed ? "px-2.5" : "px-2.5")}>
        {children}
      </div>
    </div>
  );
});
SidebarSection.displayName = "SidebarSection";

/* ─── <SidebarItem> ─────────────────────────────────────────── */

export const SidebarItem = React.forwardRef<
  HTMLButtonElement,
  SidebarItemProps
>(
  (
    {
      className,
      icon,
      active = false,
      href,
      external = false,
      badge,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const { collapsed } = useSidebarContext();
    const composedClassName = cn(
      itemBaseClasses,
      collapsed && "justify-center px-0",
      active ? itemActiveClasses : itemInactiveClasses,
      className,
    );
    const title =
      collapsed && typeof children === "string" ? children : undefined;

    const content = (
      <>
        {icon ? (
          <span
            data-slot="sidebar-item-icon"
            className={cn(
              "relative z-10 flex size-5 shrink-0 items-center justify-center",
              active
                ? "text-[var(--sidebar-active-fg,#ffffff)]"
                : "text-[var(--sidebar-muted,rgba(255,255,255,0.72))] transition-colors duration-150 group-hover/sidebar-item:text-[var(--sidebar-fg,#ffffff)]",
            )}
          >
            {icon}
          </span>
        ) : null}
        {!collapsed && (
          <span className="relative z-10 min-w-0 flex-1 truncate text-left">
            {children}
          </span>
        )}
        {!collapsed && badge ? (
          <span className="relative z-10 flex shrink-0 items-center">
            {badge}
          </span>
        ) : null}
      </>
    );

    if (href) {
      if (href.startsWith("/") && !external) {
        return (
          <Link
            ref={ref as React.Ref<HTMLAnchorElement>}
            data-slot="sidebar-item"
            data-active={active ? "true" : undefined}
            aria-current={active ? "page" : undefined}
            href={href}
            title={title}
            aria-label={title}
            className={composedClassName}
            {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
          >
            {content}
          </Link>
        );
      }

      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          data-slot="sidebar-item"
          data-active={active ? "true" : undefined}
          aria-current={active ? "page" : undefined}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          title={title}
          aria-label={title}
          className={composedClassName}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={ref}
        type="button"
        data-slot="sidebar-item"
        data-active={active ? "true" : undefined}
        aria-current={active ? "page" : undefined}
        disabled={disabled}
        title={title}
        aria-label={title}
        className={composedClassName}
        {...props}
      >
        {content}
      </button>
    );
  },
);
SidebarItem.displayName = "SidebarItem";

/* ─── <SidebarNested> ───────────────────────────────────────── */

export const SidebarNested = React.forwardRef<
  HTMLDivElement,
  SidebarNestedProps
>(
  (
    {
      icon,
      label,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      active = false,
      children,
    },
    ref,
  ) => {
    const { collapsed } = useSidebarContext();
    const reactId = React.useId();

    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const toggle = React.useCallback(() => {
      const next = !open;
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    }, [open, isControlled, onOpenChange]);

    const contentId = `sidebar-nested-content-${reactId}`;

    return (
      <div ref={ref} data-slot="sidebar-nested" className="flex flex-col">
        <button
          type="button"
          data-slot="sidebar-nested-trigger"
          data-open={open ? "true" : "false"}
          data-active={active ? "true" : undefined}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={toggle}
          title={collapsed ? label : undefined}
          className={cn(
            itemBaseClasses,
            collapsed && "justify-center px-0",
            active && collapsed ? itemActiveClasses : itemInactiveClasses,
          )}
        >
          {icon && (
            <span
              data-slot="sidebar-nested-icon"
              className="relative z-10 flex size-5 shrink-0 items-center justify-center text-[var(--sidebar-muted,rgba(255,255,255,0.72))] transition-colors duration-150 group-hover/sidebar-item:text-[var(--sidebar-fg,#ffffff)]"
            >
              {icon}
            </span>
          )}
          {!collapsed && (
            <span className="relative z-10 min-w-0 flex-1 truncate text-left">
              {label}
            </span>
          )}
          {!collapsed && (
            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 flex shrink-0 items-center text-[var(--sidebar-muted,rgba(255,255,255,0.6))] transition-transform duration-200",
                open && "rotate-90",
              )}
            >
              <NavArrowRight className="size-3.5" />
            </span>
          )}
        </button>
        {open && !collapsed && (
          <div
            id={contentId}
            data-slot="sidebar-nested-content"
            className="overflow-hidden"
          >
            <div className="relative ml-[21px] flex flex-col gap-px py-0.5 pl-2.5 before:absolute before:inset-y-1 before:left-0 before:w-px before:bg-white/15">
              {children}
            </div>
          </div>
        )}
      </div>
    );
  },
);
SidebarNested.displayName = "SidebarNested";

/* ─── <SidebarFooter> ───────────────────────────────────────── */

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  SidebarFooterProps
>(({ className, children, ...props }, ref) => {
  const { collapsed } = useSidebarContext();
  return (
    <div
      ref={ref}
      data-slot="sidebar-footer"
      data-collapsed={collapsed ? "true" : "false"}
      className={cn(
        "flex shrink-0 items-center py-3",
        "border-t border-[var(--sidebar-border,rgba(255,255,255,0.1))]",
        collapsed ? "flex-col justify-center gap-2 px-0" : "gap-2.5 px-4",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});
SidebarFooter.displayName = "SidebarFooter";

/* ─── <SidebarToggle> ───────────────────────────────────────── */

export const SidebarToggle = React.forwardRef<
  HTMLButtonElement,
  SidebarToggleProps
>(
  (
    { className, children, collapsed: collapsedProp, onToggle, ...props },
    ref,
  ) => {
    const ctx = React.useContext(SidebarContext);
    const usesContext = ctx?.variant === "collapsible";

    const collapsed = usesContext ? ctx!.collapsed : collapsedProp;
    const toggle = usesContext ? ctx!.toggleCollapsed : onToggle;

    if (collapsed === undefined || !toggle) return null;

    return (
      <button
        ref={ref}
        type="button"
        data-slot="sidebar-toggle"
        data-collapsed={collapsed ? "true" : "false"}
        onClick={toggle}
        aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
        aria-expanded={!collapsed}
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-lg outline-none",
          "text-[var(--sidebar-muted,rgba(255,255,255,0.72))]",
          "transition-colors duration-150 hover:bg-white/10 hover:text-[var(--sidebar-fg,#ffffff)]",
          "focus-visible:ring-2 focus-visible:ring-white/50",
          className,
        )}
        {...props}
      >
        {typeof children === "function"
          ? children({ collapsed })
          : children ??
            (collapsed ? (
              <SidebarExpand className="size-[17px]" />
            ) : (
              <SidebarCollapse className="size-[17px]" />
            ))}
      </button>
    );
  },
);
SidebarToggle.displayName = "SidebarToggle";
