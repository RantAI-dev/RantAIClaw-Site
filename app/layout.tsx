import type { Metadata } from 'next'
import Script from 'next/script'
import { Head } from 'nextra/components'


export const metadata: Metadata = {
  title: {
    default: 'RantAIClaw',
    template: '%s | RantAIClaw',
  },
  description:
    'Production multi-agent runtime in 100% Rust. Cold start under 200ms, multi-channel, multi-provider.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <Head />
      <body>
        {children}
        <Script
          src="https://www.rantai.dev/a.js"
          data-site="claw"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
