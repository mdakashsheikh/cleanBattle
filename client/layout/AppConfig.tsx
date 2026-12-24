'use client';
import { useContext, useEffect } from 'react';
import { LayoutContext } from './context/layoutcontext';

const AppConfig = () => {
    const { layoutConfig } = useContext(LayoutContext);

    useEffect(() => {
        document.documentElement.style.fontSize = layoutConfig.scale + 'px';
    }, [layoutConfig.scale]);

    return null;
};

export default AppConfig;
