import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { queryClient } from './lib/queryClient'
import { WastreeProvider } from './store/store'
import { Toaster } from './components/ui/sonner'

if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <WastreeProvider>
          <App />
          <Toaster richColors position="bottom-right" offset={{ bottom: 76, right: 16 }} />
        </WastreeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
