import { useLayoutEffect, useRef, useState } from 'react'

export default function TarjetaDestino({ lugar, bloqueado, guardar, eliminar, convertir }) {
  const [editando, setEditando] = useState(false)
  const [borrador, setBorrador] = useState({ nombre: '', pais: '', motivo: '' })
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const enCurso = useRef(false)
  const dialogo = useRef(null)
  const resumen = useRef(null)
  const [recortado, setRecortado] = useState(false)

  useLayoutEffect(() => {
    const textos = [...resumen.current.children]
    const medir = () => setRecortado(textos.some(texto => texto.scrollHeight > texto.clientHeight + 1))
    medir()
    const observador = new ResizeObserver(medir)
    textos.forEach(texto => observador.observe(texto))
    document.fonts.addEventListener('loadingdone', medir)
    return () => {
      observador.disconnect()
      document.fonts.removeEventListener('loadingdone', medir)
    }
  }, [lugar])

  const detalles = [lugar.categoria, lugar.catalogoId && [lugar.ciudad, 'Selección local de VIAJANDO'].filter(Boolean).join(' · '), lugar.ubicacion].filter(Boolean)
  const titulo = 'detalle-' + lugar.id

  function editar() {
    setBorrador({ nombre: lugar.nombre || '', pais: lugar.pais || '', motivo: lugar.motivo || '' })
    setMensaje('')
    setError('')
    setEditando(true)
    dialogo.current.showModal()
  }

  function cerrar() {
    dialogo.current.close()
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (bloqueado || enCurso.current) return
    if (!borrador.nombre.trim() || !borrador.pais.trim()) {
      setError('Completá el destino y el país.')
      return
    }
    enCurso.current = true
    setError('')
    try {
      const guardado = await guardar(Object.fromEntries(Object.entries(borrador).map(([campo, valor]) => [campo, valor.trim()])))
      if (!guardado) { setError('No se pudieron guardar los cambios. Intentá nuevamente.'); return }
      setMensaje('Cambios guardados.')
      cerrar()
    } finally { enCurso.current = false }
  }

  const campo = nombre => ({ value: borrador[nombre], disabled: bloqueado, onChange: evento => setBorrador({ ...borrador, [nombre]: evento.target.value }) })

  return (
    <article className="tarjeta-viaje">
      <div className="resumen-destino" ref={resumen}>
        <h3>{lugar.nombre}</h3>
        <p className="pais-destino">{lugar.pais}</p>
        <p className="motivo-destino">{lugar.motivo}</p>
      </div>
      {(recortado || detalles.length > 0) && (
        <button className="leer-destino" aria-haspopup="dialog"
          onClick={() => dialogo.current.showModal()}>Leer más</button>
      )}
      <div className="acciones-destino">
        <button disabled={bloqueado} onClick={convertir}>¡Ya lo conocí!</button>
        <button disabled={bloqueado} onClick={editar} aria-label={`Editar ${lugar.nombre}`} title="Editar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" /></svg>
        </button>
        <button disabled={bloqueado} onClick={eliminar} aria-label={`Eliminar ${lugar.nombre}`} title="Eliminar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7" /></svg>
        </button>
      </div>
      <p className="confirmacion-destino" role="status">{mensaje}</p>
      <dialog ref={dialogo} className="dialogo-destino" aria-labelledby={titulo}
        onPointerDown={evento => evento.stopPropagation()}
        onCancel={evento => { if (enCurso.current) evento.preventDefault() }}
        onClose={() => setEditando(false)}>
        {editando ? (
          <form className="formulario edicion-destino" onSubmit={enviar} noValidate aria-busy={bloqueado}>
            <h3 id={titulo}>Editar destino</h3>
            <label htmlFor={`nombre-${lugar.id}`}>Destino *</label>
            <input id={`nombre-${lugar.id}`} required autoFocus {...campo('nombre')} />
            <label htmlFor={`pais-${lugar.id}`}>País *</label>
            <input id={`pais-${lugar.id}`} required {...campo('pais')} />
            <label htmlFor={`motivo-${lugar.id}`}>¿Por qué querés conocerlo?</label>
            <textarea id={`motivo-${lugar.id}`} rows={3} {...campo('motivo')} />
            {error && <p className="error-campo" role="alert">{error}</p>}
            <div className="acciones-destino">
              <button type="submit" disabled={bloqueado}>{bloqueado ? 'Guardando…' : 'Guardar cambios'}</button>
              <button type="button" disabled={bloqueado} onClick={cerrar}>Cancelar</button>
            </div>
          </form>
        ) : (
          <>
            <h3 id={titulo}>{lugar.nombre}</h3>
            <p className="pais-destino">{lugar.pais}</p>
            <p className="motivo-destino">{lugar.motivo}</p>
            {detalles.map((texto, indice) => <p key={indice}>{texto}</p>)}
            <button onClick={cerrar}>Cerrar</button>
          </>
        )}
      </dialog>
    </article>
  )
}
