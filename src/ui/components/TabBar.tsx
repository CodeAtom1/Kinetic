import { TABS, type TabId } from '../tabs'
import { Icon } from './Icon'

export function TabBar({ current }: { current: TabId }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((tab) => (
        <a key={tab.id} href={`#/${tab.id}`} aria-current={tab.id === current ? 'page' : undefined}>
          <Icon path={tab.icon} size={22} />
          {tab.label}
        </a>
      ))}
    </nav>
  )
}
