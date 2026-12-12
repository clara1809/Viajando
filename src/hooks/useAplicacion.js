import { useState } from 'react'
import { crearConsultaLugares } from '../services/lugares'
import { filtrarViajes, obtenerFotos, separarLineas, validarViaje } from '../utils/viajes'

export default function useAplicacion(datos) {
  const [seccion, setSeccion] = useState('inicio')
  const [consultarLugares] = useState(() => crearConsultaLugares())

  const { usuario, actualizarUsuario, viajes, lugares, cargando, errores, guardando, guardarRegistro, eliminarRegistro, guardarLugarTuristico, convertirLugarEnViaje, reintentar } = datos
  const [busqueda, setBusqueda] = useState('')
  const [orden, setOrden] = useState('recientes')
  const viajesOrdenados = filtrarViajes(viajes, busqueda, orden)
  const [fotosAdicionales, setFotosAdicionales] = useState('')
  const [destacados, setDestacados] = useState('')
  const [erroresFormulario, setErroresFormulario] = useState({})
  const [erroresLugar, setErroresLugar] = useState({})
  const [confirmacion, setConfirmacion] = useState('')
  const [origenPendiente, setOrigenPendiente] = useState(null)
  const ocupadoViajes = guardando || cargando.viajes || Boolean(errores.sesion || errores.viajes) || Boolean(origenPendiente && (cargando.porConocer || errores.porConocer))
  const ocupadoLugares = guardando || cargando.porConocer || Boolean(errores.sesion || errores.porConocer)
  const [lugar, setLugar] = useState('')
  const [paisLugar, setPaisLugar] = useState('')
  const [motivo, setMotivo] = useState('')
  const [viajeEditando, setViajeEditando] = useState(null)

  const [destino, setDestino] = useState('')
  const [pais, setPais] = useState('')
  const [fecha, setFecha] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [foto, setFoto] = useState('')
  const [recuerdoSeleccionado, setRecuerdoSeleccionado] = useState(null)

  function navegarA(nuevaSeccion) {
    setSeccion(nuevaSeccion)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  async function agregarViaje(evento) {
    evento.preventDefault()

    setConfirmacion('')
    const validacion = validarViaje({ destino, pais, fecha, foto, fotosAdicionales })
    setErroresFormulario(validacion)
    if (Object.keys(validacion).length) {
      requestAnimationFrame(() => document.getElementById(Object.keys(validacion)[0] === 'fotosAdicionales' ? 'fotos-adicionales' : 'viaje-' + Object.keys(validacion)[0])?.focus())
      return
    }

    const fotos = [...new Set([foto.trim(), ...separarLineas(fotosAdicionales)].filter(Boolean))]
    const datosViaje = {
      destino: destino.trim(), pais: pais.trim(), fecha,
      descripcion: descripcion.trim(), foto: foto.trim(), fotos,
      destacados: separarLineas(destacados)
    }
    const editando = viajeEditando !== null
    const convirtiendo = origenPendiente !== null
    const guardado = convirtiendo
      ? await convertirLugarEnViaje(origenPendiente, datosViaje)
      : await guardarRegistro('viajes', datosViaje, viajeEditando)
    if (!guardado) return
    limpiarFormularioViaje()
    setBusqueda('')
    setConfirmacion(convirtiendo ? '¡Un destino soñado se convirtió en recuerdo! El viaje se guardó y se quitó de Por conocer.' : editando ? 'Los cambios del viaje se guardaron correctamente.' : 'Tu viaje se guardó correctamente.')
    navegarA('recuerdos')
  }

  async function eliminarViaje(id) {
    if (!window.confirm('¿Querés eliminar este viaje y sus recuerdos? Esta acción no se puede deshacer.')) return
    setConfirmacion('')
    const eliminado = await eliminarRegistro('viajes', id)
    if (!eliminado) return
    setConfirmacion('El viaje se eliminó correctamente.')
    if (viajeEditando === id) limpiarFormularioViaje()
    if (recuerdoSeleccionado === id) setRecuerdoSeleccionado(null)
  }

  function editarViaje(viaje) {
    setViajeEditando(viaje.id)
    setDestino(viaje.destino)
    setPais(viaje.pais)
    setFecha(viaje.fecha)
    setDescripcion(viaje.descripcion || '')
    setFoto(viaje.foto || '')
    setFotosAdicionales(obtenerFotos(viaje).filter(url => url !== viaje.foto).join('\n'))
    setDestacados(Array.isArray(viaje.destacados) ? viaje.destacados.join('\n') : '')
    setOrigenPendiente(null)
    setErroresFormulario({})
    setConfirmacion('')
    navegarA('viajes')
  }

  function limpiarFormularioViaje() {
    setDestino('')
    setPais('')
    setFecha('')
    setDescripcion('')
    setFoto('')
    setFotosAdicionales('')
    setDestacados('')
    setOrigenPendiente(null)
    setErroresFormulario({})
    setViajeEditando(null)
  }

  async function agregarLugar(evento) {
    evento.preventDefault()

    setConfirmacion('')
    const validacion = {}
    if (!lugar.trim()) validacion.nombre = 'Ingresá el lugar que querés conocer.'
    if (!paisLugar.trim()) validacion.pais = 'Ingresá el país del destino.'
    setErroresLugar(validacion)
    if (Object.keys(validacion).length) {
      requestAnimationFrame(() => document.getElementById(!lugar.trim() ? 'lugar-nombre' : 'lugar-pais')?.focus())
      return
    }

    const nuevoLugar = {
      nombre: lugar.trim(),
      pais: paisLugar.trim(),
      motivo: motivo.trim()
    }

    const guardado = await guardarRegistro('porConocer', nuevoLugar)
    if (!guardado) return
    setConfirmacion('El destino se guardó en Por conocer.')
    limpiarFormularioLugar()
  }

  function limpiarFormularioLugar() {
    setErroresLugar({})

    setLugar('')
    setPaisLugar('')
    setMotivo('')
  }

  async function eliminarLugar(id) {
    if (!window.confirm('¿Querés eliminar este destino de Por conocer?')) return
    setConfirmacion('')
    const eliminado = await eliminarRegistro('porConocer', id)
    if (eliminado) setConfirmacion('El destino se eliminó correctamente.')
  }

  function iniciarViajeDesdeLugar(destinoPendiente) {
    if (guardando) return
    limpiarFormularioViaje()
    setDestino(destinoPendiente.nombre)
    setPais(destinoPendiente.pais)
    setOrigenPendiente(destinoPendiente.id)
    setConfirmacion('')
    navegarA('viajes')
  }

  return {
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
    paginaViajes: {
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
      limpiarFormularioViaje
    },
    paginaRecuerdos: {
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
      eliminarViaje
    },
    paginaDestinos: {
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
      iniciarViajeDesdeLugar
    },
  }
}
