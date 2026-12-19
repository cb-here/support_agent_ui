type NavItem = {
  title: string
  url: string
  badge?: string
  icon?: React.ElementType
}

type NavGroup = {
  title: string
  items: NavItem[]
}

type SidebarData = {
  navGroups: NavGroup[]
}

export type { SidebarData, NavGroup, NavItem }
