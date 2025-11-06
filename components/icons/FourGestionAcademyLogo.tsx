import React from 'react';

export const FourGestionAcademyLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg height="40" viewBox="0 0 300 40" xmlns="http://www.w3.org/2000/svg" {...props}>
      <text x="0" y="20" dominantBaseline="middle" fontFamily="Arial, sans-serif" fontSize="28" fontWeight="500">
          <tspan fontWeight="800" fill="#1e293b">4</tspan>
          <tspan fontWeight="800" fill="#3b82f6">G</tspan>
          <tspan fill="#475569">ESTION</tspan>
          <tspan fill="#475569" dx="10">ACADEMY</tspan>
      </text>
  </svg>
);