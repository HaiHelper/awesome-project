"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Calendar, 
  MessageSquare, 
  FileText, 
  Target, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Heart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    description: 'View your budget overview and quarterly summaries'
  },
  {
    name: 'Planner',
    href: '/planner',
    icon: Calendar,
    description: 'Plan and allocate your NDIS budget across quarters'
  },
  {
    name: 'Chat',
    href: '/chat',
    icon: MessageSquare,
    description: 'Get help from your AI assistant'
  },
  {
    name: 'Invoicing',
    href: '/invoicing',
    icon: FileText,
    description: 'Upload and manage invoices'
  },
  {
    name: 'Goals',
    href: '/goals',
    icon: Target,
    description: 'Track your independence goals and milestones'
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
    description: 'Manage preferences and accessibility options'
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore();

  return (
    <TooltipProvider>
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-card border-r border-border transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          {!sidebarCollapsed && (
            <div className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-hai-purple" />
              <span className="font-bold text-lg text-foreground">
                Hai Helper
              </span>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn(
              "h-8 w-8 p-0",
              sidebarCollapsed && "mx-auto"
            )}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="mt-8 px-3" role="navigation" aria-label="Main navigation">
          <ul className="space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              
              const navItem = (
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isActive 
                      ? "bg-hai-purple text-white hover:bg-hai-purple/90" 
                      : "text-muted-foreground",
                    sidebarCollapsed && "justify-center px-2"
                  )}
                  aria-current={isActive ? "page" : undefined}
                  aria-describedby={sidebarCollapsed ? `tooltip-${item.name}` : undefined}
                >
                  <Icon className={cn(
                    "h-5 w-5 flex-shrink-0",
                    !sidebarCollapsed && "mr-3"
                  )} />
                  {!sidebarCollapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                </Link>
              );

              if (sidebarCollapsed) {
                return (
                  <li key={item.name}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        {navItem}
                      </TooltipTrigger>
                      <TooltipContent 
                        side="right" 
                        id={`tooltip-${item.name}`}
                        className="ml-2"
                      >
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </li>
                );
              }

              return (
                <li key={item.name}>
                  {navItem}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        {!sidebarCollapsed && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs text-muted-foreground">
                NDIS Budget Assistant
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Empowering independence through better budget management
              </p>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}