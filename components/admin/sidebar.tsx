'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  FileText,
  FolderKanban,
  Calendar,
  File,
  DollarSign,
  Newspaper,
  Package,
  Settings,
  ChevronLeft,
  ChevronRight,
  Flame,
} from 'lucide-react'

const menuItems = [
  { label: 'Dashboard',     href: '/admin/dashboard',     icon: LayoutDashboard },
  { label: 'Clientes',      href: '/admin/clientes',      icon: Users           },
  { label: 'Pedidos',       href: '/admin/pedidos',       icon: ShoppingBag     },
  { label: 'Orçamentos',    href: '/admin/orcamentos',    icon: FileText        },
  { label: 'Projetos',      href: '/admin/projetos',      icon: FolderKanban    },
  { label: 'Agenda',        href: '/admin/agenda',        icon: Calendar        },
  { label: 'Documentos',    href: '/admin/documentos',    icon: File            },
  { label: 'Financeiro',    href: '/admin/financeiro',    icon: DollarSign      },
  { label: 'Produtos',      href: '/admin/produtos',      icon: Package         },
  { label: 'Blog',          href: '/admin/blog',          icon: Newspaper       },
  { label: 'Configurações', href: '/admin/configuracoes', icon: Settings        },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <aside className={`
      relative flex flex-col bg-white border-r border-gray-200
      transition-all duration-300 ease-in-out
      ${collapsed ? 'w-16' : 'w-64'}
      min-h-screen shadow-sm
    `}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
        <div className="shrink-0 w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
          <Flame className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">Fire Safe</p>
            <p className="text-xs text-gray-400">Painel Admin</p>
          </div>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon     = item.icon
          const isActive = pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`
                flex items-center gap-3 mx-2 mb-1 px-3 py-2.5 rounded-lg
                transition-all duration-150 group
                ${isActive
                  ? 'bg-red-50 text-red-600 font-medium'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }
              `}>
              <Icon className={`shrink-0 w-5 h-5 ${isActive ? 'text-red-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
              {!collapsed && (
                <span className="text-sm truncate">{item.label}</span>
              )}
              {isActive && !collapsed && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-red-500" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Botão recolher */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="
          absolute -right-3 top-20
          w-6 h-6 rounded-full bg-white border border-gray-200
          flex items-center justify-center shadow-sm
          hover:bg-red-50 hover:border-red-200 transition-colors
          text-gray-400 hover:text-red-600
        ">
        {collapsed
          ? <ChevronRight className="w-3 h-3" />
          : <ChevronLeft  className="w-3 h-3" />
        }
      </button>
    </aside>
  )
}