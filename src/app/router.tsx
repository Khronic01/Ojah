import { createBrowserRouter } from 'react-router-dom'
import { Details } from '../features/errands/Details'
import { Location } from '../features/errands/Location'
import { Review } from '../features/errands/Review'
import { Sent } from '../features/errands/Sent'
import { Admin } from '../features/admin/Admin'
import { PasswordReset } from '../features/auth/PasswordReset'
import { Account } from '../pages/Account'
import { Errands } from '../pages/Errands'
import { Home } from '../pages/Home'
import { Marketplace } from '../pages/Marketplace'
import { Landing } from '../pages/Landing'
import { Placeholder } from '../pages/Placeholder'
import { AppLayout, RequestLayout, RootLayout } from './layouts'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: 'admin', element: <Admin /> },
      { path: 'account/reset-password', element: <PasswordReset /> },
      { index: true, element: <Landing /> },
      {
        element: <AppLayout />,
        children: [
          { path: 'app', element: <Home /> },
          { path: 'errands', element: <Errands /> },
          { path: 'market', element: <Marketplace /> },
          {
            path: 'business/shop',
            element: <Placeholder title="Business publishing is not available yet" description="Live business accounts and product listings are not connected. No demo shops are shown." />,
          },
          {
            path: 'activity',
            element: <Placeholder title="Activity" description="Live request updates and tracking will be available when request processing is connected." />,
          },
          {
            path: 'account',
            element: <Account />,
          },
        ],
      },
      {
        path: 'request',
        element: <RequestLayout />,
        children: [
          { path: 'details', element: <Details /> },
          { path: 'location', element: <Location /> },
          { path: 'review', element: <Review /> },
          { path: 'sent', element: <Sent /> },
        ],
      },
      {
        path: '*',
        element: <Placeholder title="Page not found" description="That page does not exist. Head home or start a new errand request." />,
      },
    ],
  },
])
