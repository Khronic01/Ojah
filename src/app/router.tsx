import { createBrowserRouter } from 'react-router-dom'
import { Details } from '../features/errands/Details'
import { Location } from '../features/errands/Location'
import { Review } from '../features/errands/Review'
import { Sent } from '../features/errands/Sent'
import { Home } from '../pages/Home'
import { Placeholder } from '../pages/Placeholder'
import { AppLayout, RequestLayout, RootLayout } from './layouts'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Home /> },
          {
            path: 'errands',
            element: <Placeholder title="Your errands" description="Your requests and updates will appear here when the live OJAH service is connected." />,
          },
          {
            path: 'market',
            element: <Placeholder title="Marketplace" description="Discover OJAH-approved local businesses and vendors, explore their profiles and products, and make a request with one vendor at a time." />,
          },
          {
            path: 'activity',
            element: <Placeholder title="Activity" description="Live request updates and tracking will be available when request processing is connected." />,
          },
          {
            path: 'account',
            element: <Placeholder title="Your account" description="Sign-in and account settings are planned for a future release." />,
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
