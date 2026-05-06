import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { CartProvider } from './store/CartContext.jsx'
import { I18nProvider } from './store/I18nContext.jsx'
import { ProductsProvider } from './store/ProductsContext.jsx'
import { SearchProvider } from './store/SearchContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <ProductsProvider>
          <CartProvider>
            <SearchProvider>
              <App />
            </SearchProvider>
          </CartProvider>
        </ProductsProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
)
