import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useId,
  useState,
} from 'react'

const TabsContext = createContext(null)

export function Tabs({ index, defaultIndex = 0, onChange, children }) {
  const [uncontrolledIndex, setUncontrolledIndex] = useState(defaultIndex)
  const isControlled = index !== undefined
  const selectedIndex = isControlled ? index : uncontrolledIndex
  const id = useId()

  function selectTab(nextIndex) {
    if (!isControlled) setUncontrolledIndex(nextIndex)
    onChange?.(nextIndex)
  }

  return (
    <TabsContext.Provider value={{ selectedIndex, selectTab, id }}>
      {children}
    </TabsContext.Provider>
  )
}

export function TabList({ children, className }) {
  const { selectedIndex, selectTab } = useContext(TabsContext)
  const tabs = Children.toArray(children).filter(isValidElement)

  function handleKeyDown(event) {
    let nextIndex
    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (selectedIndex + 1) % tabs.length
        break
      case 'ArrowLeft':
        nextIndex = (selectedIndex - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = tabs.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    selectTab(nextIndex)
    event.currentTarget.querySelectorAll('[role="tab"]')[nextIndex]?.focus()
  }

  return (
    <div role="tablist" className={className} onKeyDown={handleKeyDown}>
      {tabs.map((tab, i) => cloneElement(tab, { index: i }))}
    </div>
  )
}

export function Tab({ children, className, index }) {
  const { selectedIndex, selectTab, id } = useContext(TabsContext)
  const isSelected = index === selectedIndex

  return (
    <button
      type="button"
      role="tab"
      id={`${id}-tab-${index}`}
      aria-controls={`${id}-panel-${index}`}
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      className={className}
      onClick={() => selectTab(index)}
    >
      {children}
    </button>
  )
}

export function TabPanels({ children, className }) {
  const panels = Children.toArray(children).filter(isValidElement)

  return (
    <div className={className}>
      {panels.map((panel, i) => cloneElement(panel, { index: i }))}
    </div>
  )
}

export function TabPanel({ children, className, index }) {
  const { selectedIndex, id } = useContext(TabsContext)
  const isSelected = index === selectedIndex

  return (
    <div
      role="tabpanel"
      id={`${id}-panel-${index}`}
      aria-labelledby={`${id}-tab-${index}`}
      hidden={!isSelected}
      tabIndex={isSelected ? 0 : -1}
      className={className}
    >
      {children}
    </div>
  )
}
