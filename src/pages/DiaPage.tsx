import { NavLink, Outlet } from 'react-router-dom'

export function DiaPage() {
  return (
    <div className="space-y-4">
      <div className="dia-tabs" role="tablist" aria-label="Dia">
        <NavLink to="/dia" end>
          Missões
        </NavLink>
        <NavLink to="/dia/registro">Registro</NavLink>
      </div>
      <Outlet />
    </div>
  )
}
