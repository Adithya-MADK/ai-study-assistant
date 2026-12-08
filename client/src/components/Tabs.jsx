import { motion } from 'framer-motion'

/**
 * Segmented control styled tab bar. tabs = [{ id, label, icon? }]
 * The white "pill" behind the active tab slides between tabs thanks to
 * framer-motion's shared layoutId.
 */
export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => {
        const isActive = active === tab.id
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            className={`tab${isActive ? ' active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                className="tab-pill"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="tab-label">
              {Icon && <Icon size={18} />}
              {tab.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
