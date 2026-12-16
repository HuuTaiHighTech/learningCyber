import React from 'react'

const CTA = ({ children = 'Bắt đầu ngay', className = '', style = {} }) => {
  return (
    <button
      type='button'
      className={className}
      style={{
        backgroundColor: '#B7FF00',
        padding: '10px 20px',
        borderRadius: '8px',
        border: 0,
        color: 'inherit',
        cursor: 'pointer',
        font: 'inherit',
        ...style
      }}
    >
      {children}
    </button>
  )
}

export default CTA
