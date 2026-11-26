import React from 'react';

export default function Link({ onClick, className, children, style }) {
  return (
    <span 
      role="button" 
      tabIndex={0} 
      onClick={(e) => {
        e.preventDefault();
        if (onClick) onClick();
      }} 
      className={className}
      style={{ cursor: 'pointer', ...style }}
    >
      {children}
    </span>
  );
}