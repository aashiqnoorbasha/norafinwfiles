import { lazy } from 'react';
import __Layout from './Layout.jsx';

export const PAGES = {
    "Dashboard": lazy(() => import('./pages/Dashboard')),
    "LogSleep": lazy(() => import('./pages/LogSleep')),
    "History": lazy(() => import('./pages/History')),
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};
