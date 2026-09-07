import { useState, useEffect } from 'react'
import './App.css'

export default function App() {
  const [lista, setLista] = useState(() => {
    const tareasGuardadas = localStorage.getItem('mis_tareas')
    if (!tareasGuardadas) return []

    const parseadas = JSON.parse(tareasGuardadas)
    // Compatibilidad: si había tareas guardadas como texto plano, las convierte
    return parseadas.map((item) =>
      typeof item === 'string' ? { texto: item, completada: false } : item
    )
  })

  useEffect(() => {
    localStorage.setItem('mis_tareas', JSON.stringify(lista))
  }, [lista])

  const agregarTarea = (nuevaTarea) => {
    setLista([...lista, { texto: nuevaTarea, completada: false }])
  }

  const eliminarTarea = (indexParaEliminar) => {
    const nuevaLista = lista.filter((_, index) => index !== indexParaEliminar)
    setLista(nuevaLista)
  }

  const alternarCompletada = (indexParaAlternar) => {
    const nuevaLista = lista.map((tarea, index) =>
      index === indexParaAlternar
        ? { ...tarea, completada: !tarea.completada }
        : tarea
    )
    setLista(nuevaLista)
  }

  const totalCompletadas = lista.filter((t) => t.completada).length

  return (
    <div className="min-h-screen bg-slate-950 py-12 px-4">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-slate-100 mb-2 text-center">
          Lista de tareas
        </h1>

        {lista.length > 0 && (
          <p className="text-slate-500 text-sm text-center mb-6">
            {totalCompletadas} de {lista.length} completadas
          </p>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6 mt-6 shadow-lg">
          <Formulario onAgregar={agregarTarea} listaActual={lista} />
        </div>

        <Lista
          lista={lista}
          onEliminar={eliminarTarea}
          onAlternar={alternarCompletada}
        />
      </div>
    </div>
  )
}

function Formulario({ onAgregar, listaActual }) {
  const [tarea, setTarea] = useState('')
  const [error, setError] = useState('')

  const manejarEnvio = (e) => {
    e.preventDefault()

    if (tarea.trim() === '') {
      setError('Escribe algo antes de agregar')
      return
    }

    const existe = listaActual.some(
      (item) => item.texto.toLowerCase() === tarea.trim().toLowerCase()
    )

    if (existe) {
      setError('La tarea ya existe')
      return
    }

    onAgregar(tarea.trim())
    setTarea('')
    setError('')
  }

  return (
    <form onSubmit={manejarEnvio}>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="escribe tu tarea"
          value={tarea}
          onChange={(e) => {
            setTarea(e.target.value)
            if (error) setError('')
          }}
          className="flex-1 bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 rounded-lg px-3 py-2 text-sm outline-none focus:border-sky-500 transition-colors"
        />

        <button
          type="submit"
          className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          Guardar
        </button>
      </div>

      {error && (
        <p className="text-red-400 text-sm mt-3">{error}</p>
      )}
    </form>
  )
}

function Lista({ lista, onEliminar, onAlternar }) {
  if (lista.length === 0) {
    return (
      <p className="text-slate-500 text-sm text-center py-8">
        No hay tareas aún
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {lista.map((elemento, index) => (
        <Tarea
          key={index}
          index={index}
          texto={elemento.texto}
          completada={elemento.completada}
          onEliminar={onEliminar}
          onAlternar={onAlternar}
        />
      ))}
    </ul>
  )
}

function Tarea({ index, texto, completada, onEliminar, onAlternar }) {
  return (
    <li className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 flex items-center gap-3 hover:border-slate-700 transition-colors">
      <input
        type="checkbox"
        checked={completada}
        onChange={() => onAlternar(index)}
        className="w-4 h-4 shrink-0 accent-sky-500 cursor-pointer"
      />

      <span
        className={`flex-1 text-sm break-words transition-colors ${
          completada
            ? 'text-slate-500 line-through'
            : 'text-slate-200'
        }`}
      >
        {texto}
      </span>

      <button
        onClick={() => onEliminar(index)}
        className="text-slate-400 hover:text-red-400 text-xs font-medium shrink-0 transition-colors cursor-pointer"
      >
        eliminar
      </button>
    </li>
  )
}