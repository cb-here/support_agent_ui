import { MessagesSquare, ReceiptIndianRupee } from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  navGroups: [
    {
      title: 'Support',
      items: [
        {
          title: 'Threads',
          url: '/',
          icon: MessagesSquare,
        },
        {
          title: 'Refunds',
          url: '/refunds',
          icon: ReceiptIndianRupee,
        },
      ],
    },
  ],
}
