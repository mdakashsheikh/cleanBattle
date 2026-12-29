const PATHS = {
    tank: (
        <>
            <path d="M8 12h32v22a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" />
            <path d="M6 12h36M19 12V8h10v4M14 38v4M34 38v4" />
            <path d="M8 24c4-3 7-3 11 0s7 3 11 0 7-3 10 0" />
        </>
    ),
    pipe: (
        <>
            <path d="M4 12h20a12 12 0 0 1 12 12v6M4 22h20a2 2 0 0 1 2 2v6" />
            <path d="M22 30h18v5H22zM4 9v16" />
            <path d="M31 39c2 2.500 2 5 0 5s-2-2.500 0-5z" />
        </>
    ),
    sofa: <path d="M10 22v-8a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v8M6 20a4 4 0 0 1 4 4v4h28v-4a4 4 0 1 1 8 0v12H2V24a4 4 0 0 1 4-4M24 10v18M8 36v4M40 36v4" />,
    carpet: <path d="M8 10h32v28H8zM14 16h20v16H14zM24 19l5 5-5 5-5-5zM8 10V6M16 10V6M24 10V6M32 10V6M40 10V6M8 42v-4M16 42v-4M24 42v-4M32 42v-4M40 42v-4" />,
    home: <path d="M6 23 24 7l18 16M11 19v22h26V19M20 41V29h8v12" />,
    kitchen: <path d="M18 5h12v10l9 9H9l9-9zM8 42h32V33H8zM16 33v-3M32 33v-3M14 38h4M30 38h4" />,
    office: <path d="M10 42V6h20v36M30 18h10v24M4 42h40M16 13h2M23 13h1M16 21h2M23 21h1M16 29h2M23 29h1M18 42v-6h5v6M35 25h1M35 33h1" />,
    restaurant: <path d="M13 6v36M7 6v9a6 6 0 0 0 12 0V6M34 42V6c-6 3-8 10-8 20h8" />,
    hospital: <path d="M8 42V12h32v30M4 42h40M24 17v10M19 22h10M20 42v-8h8v8M14 32h1M33 32h1" />
};

export type ServiceIconName = keyof typeof PATHS;

const ServiceIcon = ({ name, className }: { name: ServiceIconName; className?: string }) => (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        {PATHS[name]}
    </svg>
);

export default ServiceIcon;
