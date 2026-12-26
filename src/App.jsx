import { Navigate, Outlet, Route, Routes } from 'react-router'
import { useAuth } from './auth/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import { Button, Loading, NarrowPage, Notice } from './components/ui.jsx'
import { errorText } from './lib/errors.js'
import ChooseUsername from './pages/ChooseUsername.jsx'
import Listings from './pages/Listings.jsx'
import Login from './pages/Login.jsx'
import MyListings from './pages/MyListings.jsx'
import NewListing from './pages/NewListing.jsx'
import NewPassword from './pages/NewPassword.jsx'
import Profile from './pages/Profile.jsx'

/** Oturum ve kullanıcı adı olmadan uygulamanın içine girilemez. */
function RequireProfile() {
  const { session, profile, profileError, reloadProfile } = useAuth()

  if (session === undefined) return <Loading />
  if (!session) return <Navigate to="/giris" replace />
  if (profileError) {
    return (
      <NarrowPage title="Profilin yüklenemedi">
        <Notice>{errorText(profileError)}</Notice>
        <Button className="mt-4" onClick={reloadProfile}>
          Tekrar dene
        </Button>
      </NarrowPage>
    )
  }
  if (profile === undefined) return <Loading />
  if (profile === null) return <ChooseUsername />
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route path="/giris" element={<Login />} />
      <Route path="/yeni-parola" element={<NewPassword />} />
      <Route element={<RequireProfile />}>
        <Route element={<Layout />}>
          <Route index element={<Listings />} />
          <Route path="ilan-ac" element={<NewListing />} />
          <Route path="ilanlarim" element={<MyListings />} />
          <Route path="profil" element={<Profile />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
