import './globals.css'

export const metadata = {
  title: 'Test Plan Management Tool',
  description: 'AI powered test plan management system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

