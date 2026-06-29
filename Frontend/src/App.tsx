import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Loader from './common/Loader';
import PageTitle from './components/PageTitle';

import ECommerce from './pages/Dashboard';
import FormElements from './pages/Form/FormElements';
import FormLayout from './pages/Form/FormLayout';
import Completeness from './pages/Completeness';
import Alerts from './pages/UiElements/Alerts';
import Buttons from './pages/UiElements/Buttons';
import DefaultLayout from './layout/DefaultLayout';
import Timeliness from './pages/Timeliness';
import Uniqueness from './pages/Uniqueness';
import Validity from './pages/Validity';
import AddConfig from './pages/AddConfig/AddConfig';
import DataConfiguration from './pages/UiElements/DataConfiguration';
import { useMsal } from '@azure/msal-react';
import GlobalDashboard from './components/Charts/GlobalDashboard';

function App() {
  const [loading, setLoading] = useState<boolean>(true);
  const { pathname } = useLocation();
  const { instance, accounts, inProgress } = useMsal();
  const isAuthenticated = accounts.length > 0;

  useEffect(() => {
    if (inProgress === 'none' && !isAuthenticated) {
      instance.loginRedirect({ scopes: ['User.Read'] });
    }
  }, [inProgress, isAuthenticated, instance]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />

      <DefaultLayout>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <PageTitle title="Global Dashboard" />
                <GlobalDashboard />
              </>
            }
          />

          {/* Optional alias */}
          <Route
            path="/dashboard"
            element={
              <>
                <PageTitle title="Global Dashboard" />
                <GlobalDashboard />
              </>
            }
          />

          {/* Data Quality */}
          <Route
            path="/dataquality"
            element={
              <>
                <PageTitle title="Data Quality" />
                <ECommerce />
              </>
            }
          />

          <Route
            path="/DataConfiguration"
            element={
              <>
                <PageTitle title="Data Configuration" />
                <DataConfiguration />
              </>
            }
          />

          <Route
            path="/forms/form-elements"
            element={
              <>
                <PageTitle title="Form Elements" />
                <FormElements />
              </>
            }
          />

          <Route
            path="/forms/form-layout"
            element={
              <>
                <PageTitle title="Form Layout" />
                <FormLayout />
              </>
            }
          />

          <Route
            path="/completeness"
            element={
              <>
                <PageTitle title="Completeness" />
                <Completeness />
              </>
            }
          />

          <Route
            path="/timeliness"
            element={
              <>
                <PageTitle title="Timeliness" />
                <Timeliness />
              </>
            }
          />

          <Route
            path="/validity"
            element={
              <>
                <PageTitle title="Data Validity" />
                <Validity />
              </>
            }
          />

          <Route
            path="/uniqueness"
            element={
              <>
                <PageTitle title="Uniqueness" />
                <Uniqueness />
              </>
            }
          />

          <Route
            path="/ui/alerts"
            element={
              <>
                <PageTitle title="Alerts" />
                <Alerts />
              </>
            }
          />

          <Route
            path="/ui/buttons"
            element={
              <>
                <PageTitle title="Buttons" />
                <Buttons />
              </>
            }
          />

          <Route path="/add-config" element={<AddConfig />} />
        </Routes>
      </DefaultLayout>
    </>
  );
}

export default App;
