import { fechaLocal } from '../utils/viajes'

export default function MisViajes({
  agregarViaje,
  guardando,
  viajeEditando,
  origenPendiente,
  erroresFormulario,
  destino,
  setDestino,
  pais,
  setPais,
  fecha,
  setFecha,
  descripcion,
  setDescripcion,
  destacados,
  setDestacados,
  foto,
  setFoto,
  fotosAdicionales,
  setFotosAdicionales,
  ocupadoViajes,
  limpiarFormularioViaje,
}) {
  return (
    <section className="seccion-viajes">
      <h1>Mis viajes</h1>

      <form onSubmit={agregarViaje} className="formulario formulario-viaje" noValidate aria-busy={guardando}>
        <h2>{viajeEditando !== null ? 'Editar viaje' : origenPendiente ? '¡Ya lo conocí!' : 'Agregar un viaje'}</h2>
        {origenPendiente && <p className="ayuda-foto">Completá tu experiencia. El destino se quitará de Por conocer únicamente cuando se guarde el viaje.</p>}
        <div className="campo-viaje">
          <label htmlFor="viaje-destino">Ciudad o destino *</label>
          <input id="viaje-destino" type="text" placeholder="Ciudad o destino" required value={destino} disabled={guardando}
            aria-invalid={Boolean(erroresFormulario.destino)} aria-describedby={erroresFormulario.destino ? 'error-destino' : undefined}
            onChange={e => setDestino(e.target.value)} />
          {erroresFormulario.destino && <p id="error-destino" className="error-campo" role="alert">{erroresFormulario.destino}</p>}
        </div>
        <div className="campo-viaje">
          <label htmlFor="viaje-pais">País *</label>
          <input id="viaje-pais" type="text" placeholder="País" required value={pais} disabled={guardando}
            aria-invalid={Boolean(erroresFormulario.pais)} aria-describedby={erroresFormulario.pais ? 'error-pais' : undefined}
            onChange={e => setPais(e.target.value)} />
          {erroresFormulario.pais && <p id="error-pais" className="error-campo" role="alert">{erroresFormulario.pais}</p>}
        </div>
        <div className="campo-viaje">
          <label htmlFor="viaje-fecha">Fecha del viaje *</label>
          <input id="viaje-fecha" type="date" required max={fechaLocal()} value={fecha} disabled={guardando}
            aria-invalid={Boolean(erroresFormulario.fecha)} aria-describedby={erroresFormulario.fecha ? 'error-fecha' : undefined}
            onChange={e => setFecha(e.target.value)} />
          {erroresFormulario.fecha && <p id="error-fecha" className="error-campo" role="alert">{erroresFormulario.fecha}</p>}
        </div>
        <div className="campo-viaje campo-completo">
          <label htmlFor="viaje-descripcion">Tu experiencia</label>
          <textarea id="viaje-descripcion" rows={3} placeholder="Contá tu experiencia, los momentos que querés recordar…" value={descripcion}
            disabled={guardando} onChange={e => setDescripcion(e.target.value)} />
        </div>
        <details className="extras-viaje" open={Boolean(viajeEditando !== null || erroresFormulario.foto || erroresFormulario.fotosAdicionales) || undefined}>
          <summary>Fotografías y lugares destacados (opcional)</summary>
          <div className="campo-viaje campo-completo">
            <label htmlFor="viaje-destacados">Lugares destacados (opcional)</label>
            <textarea id="viaje-destacados" placeholder="Un lugar por línea" value={destacados} disabled={guardando}
              onChange={e => setDestacados(e.target.value)} />
          </div>
          <div className="campo-viaje campo-completo">
            <label htmlFor="viaje-foto">URL de la fotografía principal (opcional)</label>
            <input id="viaje-foto" type="url" placeholder="https://ejemplo.com/mi-viaje.jpg" value={foto} disabled={guardando}
              aria-invalid={Boolean(erroresFormulario.foto)} aria-describedby="ayuda-foto error-foto"
              onChange={e => setFoto(e.target.value)} />
            <p id="ayuda-foto" className="ayuda-foto">Usá enlaces directos a imágenes públicas. Si una imagen no puede cargarse, mostraremos un reemplazo.</p>
            <p id="error-foto" className="error-campo" role="alert">{erroresFormulario.foto}</p>
          </div>
          <div className="campo-viaje campo-completo">
            <label htmlFor="fotos-adicionales">Más fotografías (opcional)</label>
            <textarea id="fotos-adicionales" placeholder="Una URL de imagen por línea" value={fotosAdicionales} disabled={guardando}
              aria-invalid={Boolean(erroresFormulario.fotosAdicionales)} aria-describedby="error-fotos-adicionales"
              onChange={e => setFotosAdicionales(e.target.value)} />
            <p id="error-fotos-adicionales" className="error-campo" role="alert">{erroresFormulario.fotosAdicionales}</p>
          </div>
        </details>
        <p className="ayuda-foto">* Campos obligatorios</p>
        <button type="submit" disabled={ocupadoViajes}>{guardando ? 'Guardando…' : viajeEditando !== null ? 'Guardar cambios' : 'Guardar viaje'}</button>
      </form>

      {(viajeEditando !== null || origenPendiente !== null) && (
        <button type="button" disabled={guardando} onClick={limpiarFormularioViaje}>{origenPendiente ? 'Cancelar conversión' : 'Cancelar edición'}</button>
      )}
    </section>
  )
}
