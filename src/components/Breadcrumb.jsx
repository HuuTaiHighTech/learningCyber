import React from 'react'

const Breadcrumb = ({ items }) => (
  <nav aria-label='Breadcrumb'>
    <ol className='breadcrumb course-breadcrumb'>
      {items.map((item, index) => {
        const isCurrent = index === items.length - 1

        return (
          <li
            className={`breadcrumb-item${isCurrent ? ' active' : ''}`}
            aria-current={isCurrent ? 'page' : undefined}
            key={`${item.label}-${index}`}
          >
            {item.href && !isCurrent ? <a href={item.href}>{item.label}</a> : item.label}
          </li>
        )
      })}
    </ol>
  </nav>
)

export default Breadcrumb
