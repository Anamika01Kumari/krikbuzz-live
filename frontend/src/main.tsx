import {createRoot} from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import App from './App'
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>)
if(import.meta.env.MODE==='production' && 'serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js')
