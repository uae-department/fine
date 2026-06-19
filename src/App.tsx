import { Route, Switch } from 'wouter'
import PaymentPage from './pages/PaymentPage'
import SuccessPage from './pages/SuccessPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  return (
    <Switch>
      <Route path="/" component={PaymentPage} />
      <Route path="/success/:challan" component={SuccessPage} />
      <Route path="/admin" component={AdminPage} />
      <Route>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800">Page Not Found</h1>
            <a href="/" className="text-emerald-600 mt-2 inline-block hover:underline">Return to Payment Portal</a>
          </div>
        </div>
      </Route>
    </Switch>
  )
}
