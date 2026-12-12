import { useEffect, useRef, useState } from 'react'
import Carrusel from '../components/common/Carrusel'
import TarjetaDestino from '../components/destinos/TarjetaDestino'
import LugaresTuristicos from '../components/destinos/LugaresTuristicos'

function DestinosPendientes({ children }) {
  const contenedor = useRef(null)
  const [limites, setLimites] = useState({ inicio: true, fin: true })

  useEffect(() => {
    const lista = contenedor.current.querySelector('.carrusel-destinos')
    function actualizar() {
      setLimites({
        inicio: lista.scrollLeft <= 1,
        fin: lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 1,
      })
    }
    actualizar()
    const observador = new ResizeObserver(actualizar)
    observador.observe(lista)
    observador.observe(lista.firstElementChild)
    lista.addEventListener('scroll', actualizar)
    return () => {
      observador.disconnect()
      lista.removeEventListener('scroll', actualizar)
    }
  }, [children.length])

  function mover(direccion) {
    const lista = contenedor.current.querySelector('.carrusel-destinos')
    const [primera, segunda] = lista.children
    if (!segunda) return
    lista.scrollBy({
      left: direccion * (segunda.offsetLeft - primera.offsetLeft),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <div ref={contenedor}>
      {!(limites.inicio && limites.fin) && (
        <div className="flechas-destinos">
          {[-1, 1].map(direccion => (
            <button key={direccion} type="button" onClick={() => mover(direccion)}
              disabled={direccion < 0 ? limites.inicio : limites.fin}
              aria-label={direccion < 0 ? 'Destino anterior' : 'Destino siguiente'}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d={direccion < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
              </svg>
            </button>
          ))}
        </div>
      )}
      <Carrusel className={'carrusel-recuerdos carrusel-destinos' + (children.length === 1 ? ' destino-unico' : '')}
        aria-label="Destinos pendientes. Usá las flechas del teclado para desplazarte.">
        {children}
      </Carrusel>
    </div>
  )
}

function contador(cantidad) {
  if (!cantidad) return 'Todavía no guardaste destinos.'
  if (cantidad === 1) return '1 destino esperando convertirse en recuerdo'
  return cantidad + ' destinos esperando convertirse en recuerdos'
}

export default function PorConocer({
  agregarLugar,
  guardando,
  erroresLugar,
  lugar,
  setLugar,
  paisLugar,
  setPaisLugar,
  motivo,
  setMotivo,
  ocupadoLugares,
  consultarLugares,
  guardarLugarTuristico,
  lugares,
  cargando,
  errores,
  ocupadoViajes,
  guardarRegistro,
  eliminarLugar,
  iniciarViajeDesdeLugar,
}) {
  return (
    <section className="seccion-destinos">
        <h1>Por conocer</h1>

        <form onSubmit={agregarLugar} className="formulario" noValidate aria-busy={guardando}>
          <h2>Agregar un destino</h2>

          <label htmlFor="lugar-nombre">Destino *</label>
          <input
            id="lugar-nombre" required aria-invalid={Boolean(erroresLugar.nombre)} aria-describedby="error-lugar-nombre"
            type="text"
            placeholder="Lugar que quiero conocer"
            value={lugar}
            disabled={guardando}
                    onChange={(e) => setLugar(e.target.value)}
          />

          <p id="error-lugar-nombre" className="error-campo" role="alert">{erroresLugar.nombre}</p>
          <label htmlFor="lugar-pais">País *</label>
          <input
            id="lugar-pais" required aria-invalid={Boolean(erroresLugar.pais)} aria-describedby="error-lugar-pais"
            type="text"
            placeholder="País"
            value={paisLugar}
            disabled={guardando}
                    onChange={(e) => setPaisLugar(e.target.value)}
          />

          <p id="error-lugar-pais" className="error-campo" role="alert">{erroresLugar.pais}</p>
          <label htmlFor="lugar-motivo">¿Por qué querés conocerlo?</label>
          <textarea
            id="lugar-motivo"
            placeholder="¿Por qué quiero conocer este lugar?"
            value={motivo}
            disabled={guardando}
                    onChange={(e) => setMotivo(e.target.value)}
          />

          <button type="submit" disabled={ocupadoLugares}>{guardando ? 'Guardando…' : 'Guardar destino'}</button>
        </form>

        <LugaresTuristicos consultar={consultarLugares} guardar={guardarLugarTuristico} guardados={lugares} bloqueado={ocupadoLugares} />

        <div className="lista-viajes">
          <h2>Mis destinos pendientes</h2>
          <p className="contador-destinos" role="status">
            {!cargando.porConocer && !errores.porConocer && !errores.sesion && contador(lugares.length)}
          </p>

          {!cargando.porConocer && !errores.porConocer && !errores.sesion && lugares.length === 0 && (
            <div className="estado-vacio"><p>Todos los grandes viajes empiezan con un destino soñado.</p><button type="button" onClick={() => document.getElementById('lugar-nombre')?.focus()}>Guardá tu primer destino</button></div>
          )}

          {lugares.length > 0 && (
            <DestinosPendientes>
              {lugares.map((lugar) => (
                <TarjetaDestino key={lugar.id} lugar={lugar} bloqueado={ocupadoLugares || ocupadoViajes}
                  guardar={datos => guardarRegistro('porConocer', datos, lugar.id)}
                  eliminar={() => eliminarLugar(lugar.id)} convertir={() => iniciarViajeDesdeLugar(lugar)} />
              ))}
            </DestinosPendientes>
          )}
        </div>
      </section>
  )
}
