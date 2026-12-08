import { useState } from "react";
import { useLocation } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

function App() {
  const location = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);

  const mostrarLayout =
    location.pathname !== "/" &&
    location.pathname !== "/cadastro";

  const toggleMenu = () => setMenuAberto((prev) => !prev);

  return (
    <>
      {mostrarLayout && <Header toggleMenu={toggleMenu} />}
      {mostrarLayout && <Sidebar menuAberto={menuAberto} />}

      <main className={mostrarLayout ? "conteudo" : ""}>
        <AppRoutes />
      </main>
    </>
  );
}

export default App;