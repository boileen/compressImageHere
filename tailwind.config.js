/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Primary palette (design.md)
        primary: '#006948',
        'primary-hover': '#005137',
        'primary-tint': '#d5fae8',
        secondary: '#006a61',
        'secondary-tint': '#d2faf3',

        // Surfaces & structure
        canvas: '#fbf8fc',
        surface: '#FFFFFF',
        'surface-muted': '#f0edf1',
        border: '#ebe7ec',
        'border-strong': '#bccac0',

        // Text
        text: '#18181B',
        'text-muted': '#52525B',
        'text-subtle': '#71717A',

        // Feedback
        error: '#BA1A1A',
        'error-tint': '#FFDAD6',

        // Aliases kept so the Stitch mockup classes can be ported verbatim
        'surface-container': '#F4F4F5',
        'surface-container-low': '#FAFAFA',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-high': '#E4E4E7',
        'surface-variant': '#E4E4E7',
        'on-surface': '#18181B',
        'on-surface-variant': '#52525B',
        'primary-container': '#ECFDF5',
        'on-primary': '#FFFFFF',
        'on-primary-container': '#047857',
        'primary-fixed': '#ECFDF5',
        'primary-fixed-dim': '#A7F3D0',
        'on-primary-fixed-variant': '#047857',
        outline: '#D4D4D8',
        'outline-variant': '#E4E4E7',
        'inverse-primary': '#A7F3D0',
        background: '#FAFAFA',
        'on-background': '#18181B',
        'error-container': '#FFDAD6',
        'on-error': '#FFFFFF',
      },

      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        metric: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        // Token families so mockup classes like `font-headline-lg` keep working
        'display-mobile': ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline-lg': ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline-lg-mobile': ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline-md': ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline-sm': ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'body-lg': ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'body-md': ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'body-sm': ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'label-md': ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'label-sm': ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'metric-lg': ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        'metric-md': ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        'metric-sm': ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },

      fontSize: {
        display: ['44px', { lineHeight: '52px', letterSpacing: '-0.03em' }],
        'display-mobile': ['32px', { lineHeight: '38px', letterSpacing: '-0.02em' }],
        'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
        'headline-lg-mobile': ['24px', { lineHeight: '30px', letterSpacing: '-0.02em' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em' }],
        'headline-sm': ['17px', { lineHeight: '24px', letterSpacing: '-0.01em' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '-0.005em' }],
        'body-md': ['14px', { lineHeight: '20px' }],
        'body-sm': ['13px', { lineHeight: '18px' }],
        'label-md': ['13px', { lineHeight: '16px', letterSpacing: '0.01em' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.02em' }],
        'metric-lg': ['24px', { lineHeight: '30px', letterSpacing: '-0.02em' }],
        'metric-md': ['14px', { lineHeight: '18px', letterSpacing: '-0.01em' }],
        'metric-sm': ['12px', { lineHeight: '16px' }],
      },

      spacing: {
        margin: '2rem',
        'margin-mobile': '1rem',
        gutter: '1.5rem',
        'gutter-mobile': '1rem',
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2rem',
      },

      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        md: '8px',
        lg: '8px',
        xl: '16px',
        '2xl': '16px',
        card: '16px',
        control: '8px',
        full: '9999px',
      },

      boxShadow: {
        card: '0 1px 3px rgba(24, 24, 27, 0.04), 0 4px 12px rgba(24, 24, 27, 0.03)',
        float: '0 8px 24px rgba(24, 24, 27, 0.08)',
        modal: '0 16px 36px rgba(24, 24, 27, 0.12)',
        well: 'inset 0 1px 2px rgba(24, 24, 27, 0.04)',
      },
    },
  },
  plugins: [],
}
