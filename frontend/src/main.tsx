// import './index.css';
// import App from './App.tsx';
// import { Provider } from 'react-redux';
// import { StrictMode } from 'react';
// import { createRoot } from 'react-dom/client';


// createRoot(document.getElementById("root")!).render(
//   <StrictMode>
//     <Provider>
//       <App />
//     </Provider>
//   </StrictMode>
// );

import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { Provider } from 'react-redux';
import reduxStore from './services/store.ts';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <Provider store={reduxStore}>
        <App />
      </Provider>
    </React.StrictMode>
  );
}