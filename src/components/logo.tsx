export const Logo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 200 100"
    width="150"
    height="75"
    {...props}
  >
    <defs>
      <linearGradient id="flaskGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3A4D99" />
        <stop offset="100%" stopColor="#2F3E7A" />
      </linearGradient>
    </defs>

    {/* Leaf */}
    <path
      d="M100,20 C110,0 180,10 190,50 C200,90 150,110 100,90 C50,110 0,90 10,50 C20,10 90,0 100,20 Z"
      fill="#34A853"
    />
    <path
      d="M102,18 C140,35 170,55 188,48"
      fill="none"
      stroke="#E8F5E9"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M100,45 C130,55 150,70 170,80"
      fill="none"
      stroke="#E8F5E9"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M98,18 C60,35 30,55 12,48"
      fill="none"
      stroke="#E8F5E9"
      strokeWidth="2"
      strokeLinecap="round"
    />
     <path
      d="M100,45 C70,55 50,70 30,80"
      fill="none"
      stroke="#E8F5E9"
      strokeWidth="2"
      strokeLinecap="round"
    />
     <path
      d="M100,20 V90"
      fill="none"
      stroke="#E8F5E9"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Flask */}
    <path
      d="M40,75 L55,15 C55,5 85,5 85,15 L100,75 L40,75 Z"
      fill="url(#flaskGradient)"
      transform="translate(15, -2)"
    />
     <rect x="58" y="3" width="24" height="10" rx="4" fill="url(#flaskGradient)" transform="translate(15, -2)"/>

    {/* Tooth */}
    <path
      d="M 60,35
         C 55,45 60,55 70,55
         C 80,55 85,45 80,35
         L 75,45 L 70,38 L 65,45 Z
         M 62,55 L 65,65 L 70,60 L 75,65 L 78,55 Z
        "
      fill="white"
       transform="translate(8, 0)"
    />

    {/* Text */}
    <text x="2" y="95" fontFamily="var(--font-space-grotesk), sans-serif" fontSize="24" fontWeight="bold">
      <tspan fill="#34A853">Bios</tspan>
      <tspan fill="#4285F4">äni</tspan>
    </text>
  </svg>
);
