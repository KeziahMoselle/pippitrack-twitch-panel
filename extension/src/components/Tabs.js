import { createContext, useContext, useState, Children, cloneElement } from 'react'

const TabsContext = createContext(null)

export function Tabs({ index, onChange, defaultIndex = 0, children, ...props }) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex)
  const isControlled = index !== undefined
  const currentIndex = isControlled ? index : internalIndex

  function handleChange(newIndex) {
    if (!isControlled) setInternalIndex(newIndex)
    if (onChange) onChange(newIndex)
  }

  return (
    <TabsContext.Provider value={{ index: currentIndex, onChange: handleChange }}>
      <div {...props}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabList({ children, ...props }) {
  const context = useContext(TabsContext)

  return (
    <div role="tablist" {...props}>
      {Children.map(children, (child, i) => {
        if (!child || typeof child === 'string') return child
        return cloneElement(child, {
          'aria-selected': context?.index === i ? 'true' : 'false',
          onClick: () => context?.onChange(i),
        })
      })}
    </div>
  )
}

export function Tab({ children, ...props }) {
  return (
    <button role="tab" type="button" {...props}>
      {children}
    </button>
  )
}

export function TabPanels({ children, ...props }) {
  const context = useContext(TabsContext)

  return (
    <div {...props}>
      {Children.map(children, (child, i) => {
        if (!child || typeof child === 'string') return child
        return (
          <div style={{ display: context?.index === i ? 'block' : 'none' }}>
            {child}
          </div>
        )
      })}
    </div>
  )
}

export function TabPanel({ children, ...props }) {
  return (
    <div role="tabpanel" {...props}>
      {children}
    </div>
  )
}