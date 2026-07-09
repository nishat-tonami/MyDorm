import { createContext, useContext, useState } from 'react';

const UIContext = createContext(null);

export function UIProvider({ children }) {
    const [showLogin, setShowLogin] = useState(false);

    return (
        <UIContext.Provider value={{ showLogin, setShowLogin }}>
            {children}
        </UIContext.Provider>
    );
}

export function useUI() {
    return useContext(UIContext);
}