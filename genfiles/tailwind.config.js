/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
  			body: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
  			display: ['Cormorant Garamond', 'Iowan Old Style', 'Georgia', 'serif'],
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			cream: 'hsl(var(--cream) / <alpha-value>)',
  			ivory: 'hsl(var(--ivory) / <alpha-value>)',
  			forest: 'hsl(var(--forest) / <alpha-value>)',
  			sage: 'hsl(var(--sage) / <alpha-value>)',
  			olive: 'hsl(var(--olive) / <alpha-value>)',
  			charcoal: 'hsl(var(--charcoal) / <alpha-value>)',
  			warmgray: 'hsl(var(--warmgray) / <alpha-value>)',
  			gold: 'hsl(var(--gold) / <alpha-value>)',
  			snoozely: {
  				bg: 'hsl(var(--snz-bg) / <alpha-value>)',
  				card: 'hsl(var(--snz-card) / <alpha-value>)',
  				'card-soft': 'hsl(var(--snz-card-soft) / <alpha-value>)',
  				text: 'hsl(var(--snz-text) / <alpha-value>)',
  				muted: 'hsl(var(--snz-muted) / <alpha-value>)',
  				'muted-soft': 'hsl(var(--snz-muted-soft) / <alpha-value>)',
  				border: 'hsl(var(--snz-border) / <alpha-value>)',
  				nav: 'hsl(var(--snz-nav) / <alpha-value>)',
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		keyframes: {
  			'accordion-down': {
  				from: { height: '0' },
  				to: { height: 'var(--radix-accordion-content-height)' }
  			},
  			'accordion-up': {
  				from: { height: 'var(--radix-accordion-content-height)' },
  				to: { height: '0' }
  			},
  			'fade-in': {
  				from: { opacity: '0', transform: 'translateY(8px)' },
  				to: { opacity: '1', transform: 'translateY(0)' }
  			},
  			'slide-in': {
  				from: { opacity: '0', transform: 'translateX(20px)' },
  				to: { opacity: '1', transform: 'translateX(0)' }
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'fade-in': 'fade-in 0.4s ease-out',
  			'slide-in': 'slide-in 0.3s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
