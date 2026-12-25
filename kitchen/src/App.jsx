import { BrowserRouter } from 'react-router-dom';
import { KitchenProvider } from './context/KitchenContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

function App() {
  return (
    <BrowserRouter>
      <KitchenProvider>
        <AppRoutes />
      </KitchenProvider>
    </BrowserRouter>
  );
}

export default App;
