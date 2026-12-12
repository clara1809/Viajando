import { lazy, Suspense } from 'react'
import Carrusel from '../components/common/Carrusel'
import FotoRecuerdo from '../components/recuerdos/FotoRecuerdo'
import { FotosDelViaje } from '../components/recuerdos/GaleriaRecuerdos'
import { obtenerFotos } from '../utils/viajes'

const MapaRecuerdos = lazy(() => import('../components/recuerdos/MapaRecuerdos'))

export default function MisRecuerdos({
  busqueda,
  setBusqueda,
  orden,
  setOrden,
  cargando,
  errores,
  viajes,
  viajesOrdenados,
  navegarA,
  recuerdoSeleccionado,
  setRecuerdoSeleccionado,
  ocupadoViajes,
  editarViaje,
  eliminarViaje,
}) {
  return (
    <section className="seccion-recuerdos">
      <h1>Mis recuerdos</h1>
      <div className="filtros-recuerdos">
        <div><label htmlFor="buscar-recuerdo">Buscar destino o país</label>
          <input id="buscar-recuerdo" type="search" placeholder="¿Qué viaje querés recordar?" value={busqueda} onChange={e => setBusqueda(e.target.value)} /></div>
        <div><label htmlFor="orden-recuerdos">Ordenar por fecha</label>
          <select id="orden-recuerdos" value={orden} onChange={e => setOrden(e.target.value)}>
            <option value="recientes">Más recientes primero</option><option value="antiguos">Más antiguos primero</option>
          </select></div>
      </div>

      {cargando.viajes ? (
        <p role="status">Cargando tus recuerdos…</p>
      ) : errores.viajes || errores.sesion ? (
        <p>No se pudieron recuperar tus recuerdos.</p>
      ) : viajes.length === 0 ? (
        <div className="estado-vacio"><p>Todavía no guardaste ningún recuerdo. Tu próxima historia empieza con un viaje.</p>
          <button onClick={() => navegarA('viajes')}>Registrar mi primer viaje</button></div>
      ) : viajesOrdenados.length === 0 ? (
        <div className="estado-vacio"><p>No encontramos recuerdos para esa búsqueda.</p><button onClick={() => setBusqueda('')}>Ver todos mis recuerdos</button></div>
      ) : (
        <>
          <Carrusel id="carrusel-recuerdos" className={'carrusel-recuerdos' + (viajesOrdenados.length === 1 ? ' recuerdo-unico' : '')}
      aria-label="Viajes guardados. Usá las flechas del teclado para desplazarte.">
            {viajesOrdenados.map((viaje) => (
              <article className="tarjeta-recuerdo" key={viaje.id}>
                <button className="abrir-recuerdo" id={'recuerdo-' + viaje.id}
                  onClick={() => setRecuerdoSeleccionado(recuerdoSeleccionado === viaje.id ? null : viaje.id)}
                  aria-expanded={recuerdoSeleccionado === viaje.id}
                  aria-controls={`experiencia-${viaje.id}`}>
                  <FotoRecuerdo key={obtenerFotos(viaje)[0] || 'sin-foto'} foto={obtenerFotos(viaje)[0]} destino={viaje.destino} />
                  <span className="datos-recuerdo">
                    <span className="destino-recuerdo">{viaje.destino}</span>
                    <span>{viaje.pais}</span>
                    <time dateTime={viaje.fecha}>{viaje.fecha ? viaje.fecha.split('-').reverse().join('/') : 'Sin fecha'}</time>
                    <span className="enlace-experiencia">{recuerdoSeleccionado === viaje.id ? 'Cerrar recuerdo' : 'Ver recuerdo'}</span>
                  </span>
                </button>
                <div id={`experiencia-${viaje.id}`} className="experiencia-recuerdo" hidden={recuerdoSeleccionado !== viaje.id}>
                  <h2>Mi experiencia</h2>
                  <p>{viaje.descripcion || 'No agregaste una descripción de este viaje.'}</p>
                  {Array.isArray(viaje.destacados) && viaje.destacados.length > 0 && <><h2>Lugares destacados</h2><ul>{viaje.destacados.map((nombre, indice) => <li key={indice}>{nombre}</li>)}</ul></>}
                  <FotosDelViaje viaje={viaje} />
                <div className="acciones-recuerdo">
                  <button disabled={ocupadoViajes} onClick={() => editarViaje(viaje)} aria-label={`Editar viaje a ${viaje.destino}`}>Editar</button>
                  <button disabled={ocupadoViajes} onClick={() => eliminarViaje(viaje.id)} aria-label={`Eliminar viaje a ${viaje.destino}`}>Eliminar</button>
                </div>
                </div>
              </article>
            ))}
          </Carrusel>
        </>
      )}
      <Suspense fallback={<p role="status">Cargando tu mapa…</p>}>
        <MapaRecuerdos viajes={viajes} />
      </Suspense>
    </section>
  )
}
