import { createRoot } from "react-dom/client";
import { Provider } from 'react-redux';
import store from './redux/store';
import App from "./App.tsx";
import "./index.css";
import { HelmetProvider } from 'react-helmet-async';

createRoot(document.getElementById("root")!).render(
    <Provider store={store}>
        <HelmetProvider>
            <App />
        </HelmetProvider>
    </Provider>
);
