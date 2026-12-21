import {
  BookOpen,
  BriefcaseBusiness,
  ChartNoAxesColumn,
  Crown,
  FileSearch,
  FlaskConical,
  LayoutDashboard,
  MessagesSquare,
  Route,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  adminOnly?: boolean
}

export const navigation: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'Career',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/resume', label: 'Resume Analyzer', icon: FileSearch },
      { to: '/job-match', label: 'Job Matcher', icon: BriefcaseBusiness },
      { to: '/roadmap', label: 'Career Roadmap', icon: Route },
    ],
  },
  {
    heading: 'Learn',
    items: [
      { to: '/learning', label: 'Learning Hub', icon: BookOpen },
      { to: '/labs', label: 'Hands-on Labs', icon: FlaskConical },
      { to: '/interview', label: 'Interview Prep', icon: MessagesSquare },
      { to: '/progress', label: 'My Progress', icon: ChartNoAxesColumn },
    ],
  },
  {
    heading: 'Account',
    items: [
      { to: '/profile', label: 'Profile', icon: UserRound },
      { to: '/premium', label: 'Premium', icon: Crown },
      { to: '/admin', label: 'Admin', icon: ShieldCheck, adminOnly: true },
    ],
  },
]
