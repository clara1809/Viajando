import Inicio from './components/inicio/Inicio'
import AccesoCuenta from './components/cuenta/AccesoCuenta'
import MisViajes from './pages/MisViajes'
import MisRecuerdos from './pages/MisRecuerdos'
import PorConocer from './pages/PorConocer'
import useAplicacion from './hooks/useAplicacion'
import useDatosUsuario from './hooks/useDatosUsuario'
import './App.css'

function Aplicacion({ datos }) {
  const {
    seccion,
    usuario,
    actualizarUsuario,
    viajes,
    lugares,
    cargando,
    errores,
    guardando,
    reintentar,
    confirmacion,
    navegarA,
    paginaViajes, paginaRecuerdos, paginaDestinos
  } = useAplicacion(datos)

  return (
    <div>
      <nav className="navegacion" aria-label="Navegación principal">
        <h3>
          <button className="marca-inicio" translate="no" type="button" aria-label="VIAJANDO: volver a Inicio" onClick={() => navegarA('inicio')}>
            <img className="logo-viajando" src="/viajando.logo.svg" alt="VIAJANDO" width="80" height="80" />
          </button>
        </h3>

        <div>
          <button aria-current={seccion === 'viajes' ? 'page' : undefined} onClick={() => navegarA('viajes')}>
            Mis viajes
          </button>

          <button aria-current={seccion === 'recuerdos' ? 'page' : undefined} onClick={() => navegarA('recuerdos')}>
            Mis recuerdos
          </button>

          <button aria-current={seccion === 'destinos' ? 'page' : undefined} onClick={() => navegarA('destinos')}>
            Por conocer
          </button>
        </div>
        <AccesoCuenta usuario={usuario} bloqueado={guardando} actualizarUsuario={actualizarUsuario} />
      </nav>

      <main>
        {confirmacion && <p className="mensaje-confirmacion" role="status">{confirmacion}</p>}
        {(cargando.viajes || cargando.porConocer) && <p role="status">Conectando y cargando tus datos…</p>}
        {guardando && <p role="status">Guardando cambios… Si estás sin conexión, se confirmarán cuando vuelva internet.</p>}
        {Object.values(errores).filter(Boolean).map((mensaje) => <p role="alert" key={mensaje}>{mensaje}</p>)}
        {Object.values(errores).some(Boolean) && (
          <button type="button" disabled={guardando} onClick={reintentar}>Reintentar conexión</button>
        )}
        {seccion === 'inicio' && <Inicio explorarRecuerdos={() => navegarA('recuerdos')} viajes={viajes} lugares={lugares} cargando={cargando.viajes || cargando.porConocer} error={Boolean(errores.sesion || errores.viajes || errores.porConocer)} />}

        {seccion === 'viajes' && (
          <MisViajes {...paginaViajes} />
        )}

        {seccion === 'recuerdos' && (
          <MisRecuerdos {...paginaRecuerdos} />
        )}

        {seccion === 'destinos' && (
          <PorConocer {...paginaDestinos} />
        )}

        <footer className="pie-aplicacion"><span translate="no">VIAJANDO</span><p>Tu mundo, tus historias.</p></footer>
      </main>
    </div>
  )
}

function App() {
  const datos = useDatosUsuario()
  if (datos.comprobandoSesion) return <main className="pantalla-acceso"><header className="bienvenida-acceso"><img className="logo-acceso" src="/viajando.logo.svg" alt="" width="72" height="72" /><h1 translate="no">VIAJANDO</h1><h2>Tu mundo, tus historias</h2></header><p role="status">Comprobando tu sesión…</p></main>
  if (!datos.usuario || datos.usuario.isAnonymous) return <AccesoCuenta key={datos.usuario?.uid || 'acceso'} usuario={datos.usuario} actualizarUsuario={datos.actualizarUsuario} />
  // Un cambio de UID descarta borradores y selecciones de la cuenta anterior.
  return <Aplicacion key={datos.usuario?.uid || 'sin-sesion'} datos={datos} />
}

export default App
