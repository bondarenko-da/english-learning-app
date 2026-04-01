import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'English Learning App - Учим английский весело!',
  description: 'Интерактивное приложение для изучения английского языка для школьниц',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
