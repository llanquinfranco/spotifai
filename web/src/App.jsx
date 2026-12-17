import { Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import PlaylistsPage from "./pages/PlaylistsPage";
import PlaylistDetailPage from "./pages/PlaylistDetailPage";
import FaqPage from "./pages/FaqPage";
import ContactPage from "./pages/ContactPage";
import LoginPage from "./pages/LoginPage";
import CreatePlaylistPage from "./pages/CreatePlaylistPage";
import EditPlaylistPage from "./pages/EditPlaylistPage";
import MessagesPage from "./pages/MessagesPage"
import NotFoundPage from "./pages/NotFoundPage";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";

function App() {
    
    
    

    return (
        <>
            <ScrollToTop />

            <Navbar />
            
            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    
                    <Route path="/playlists" element={<PlaylistsPage />} />

                    <Route path="/playlists/:id" element={<PlaylistDetailPage />} />
                    
                    <Route path="/faq" element={<FaqPage />} />
                    
                    <Route path="/contacto" element={<ContactPage />} />
                    
                    <Route path="/login" element={<LoginPage />} />
                    
                    <Route
                        path="/admin/crear-playlist"
                        element={
                            <ProtectedRoute soloAdmin>
                                <CreatePlaylistPage key="crear" />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/editar-playlist/:id"
                        element={
                            <ProtectedRoute soloAdmin>
                                <EditPlaylistPage />
                            </ProtectedRoute>
                        }
                    />
                    
                    <Route
                        path="/admin/consultas"
                        element={
                            <ProtectedRoute>
                                <MessagesPage />
                            </ProtectedRoute>
                        }
                    />
                    
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>
            
            <Footer/>
            
            
        </>
    );
}

export default App;
