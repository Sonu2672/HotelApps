import { BrowserRouter } from 'react-router-dom';
import { CustomerProvider } from './context/CustomerContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

function App() {
  return (
    <BrowserRouter>
      <CustomerProvider>
        <AppRoutes />
      </CustomerProvider>
    </BrowserRouter>
  );
}

export default App;
