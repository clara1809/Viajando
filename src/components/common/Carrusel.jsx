import { useRef } from 'react'

export default function Carrusel({ children, ...propiedades }) {
  const arrastreRef = useRef(null)

  function iniciarArrastre(evento) {
    arrastreRef.current = null
    if (evento.target.closest('.fotos-del-viaje, .acciones-recuerdo, .acciones-destino, .edicion-destino')) return
    if (evento.pointerType !== 'mouse' || evento.button !== 0) return
    arrastreRef.current = {
      inicioX: evento.clientX,
      scrollInicial: evento.currentTarget.scrollLeft,
      activo: true,
      movido: false
    }
  }

  function moverArrastre(evento) {
    const arrastre = arrastreRef.current
    if (!arrastre?.activo) return
    const distancia = evento.clientX - arrastre.inicioX
    if (!arrastre.movido && Math.abs(distancia) < 6) return
    const carrusel = evento.currentTarget
    if (!arrastre.movido) {
      arrastre.movido = true
      carrusel.setPointerCapture(evento.pointerId)
      carrusel.classList.add('arrastrando')
      carrusel.focus({ preventScroll: true })
    }
    evento.preventDefault()
    carrusel.scrollLeft = arrastre.scrollInicial - distancia
  }

  function terminarArrastre(evento) {
    const arrastre = arrastreRef.current
    if (!arrastre?.activo) return
    arrastre.activo = false
    const carrusel = evento.currentTarget
    carrusel.classList.remove('arrastrando')
    if (carrusel.hasPointerCapture(evento.pointerId)) {
      carrusel.releasePointerCapture(evento.pointerId)
    }
    if (arrastre.movido) {
      const tarjetas = [...carrusel.querySelectorAll('.tarjeta-recuerdo, .tarjeta-viaje')]
      const posiciones = tarjetas.map((tarjeta) => tarjeta.offsetLeft - tarjetas[0].offsetLeft)
      const masCercana = posiciones.reduce((anterior, actual) =>
        Math.abs(actual - carrusel.scrollLeft) < Math.abs(anterior - carrusel.scrollLeft) ? actual : anterior
      , 0)
      carrusel.scrollTo({ left: masCercana, behavior: movimientoSuave() })
    }
  }

  function movimientoSuave() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  }

  function navegarRecuerdos(evento) {
    if (evento.target !== evento.currentTarget) return
    const carrusel = evento.currentTarget
    const tarjeta = carrusel.querySelector('.tarjeta-recuerdo, .tarjeta-viaje')
    if (!tarjeta) return
    const paso = tarjeta.getBoundingClientRect().width + 24
    if (evento.key === 'ArrowRight' || evento.key === 'ArrowLeft') {
      evento.preventDefault()
      carrusel.scrollBy({ left: evento.key === 'ArrowRight' ? paso : -paso, behavior: movimientoSuave() })
    }
  }

  return (
    <div {...propiedades}
      role="region" tabIndex={0}
      onPointerDown={iniciarArrastre} onPointerMove={moverArrastre}
      onPointerUp={terminarArrastre} onPointerCancel={terminarArrastre}
      onLostPointerCapture={terminarArrastre}
      onPointerLeave={evento => {
        if (arrastreRef.current?.activo && !arrastreRef.current.movido) terminarArrastre(evento)
      }}
      onDragStart={evento => {
        if (!evento.target.closest('.edicion-destino')) evento.preventDefault()
      }}
      onClickCapture={evento => {
        if (evento.detail > 0 && arrastreRef.current?.movido) {
          evento.preventDefault()
          evento.stopPropagation()
        }
      }}
      onKeyDown={navegarRecuerdos}>
      {children}
    </div>
  )
}
