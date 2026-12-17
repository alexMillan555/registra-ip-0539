export const getUsuario = () => {
    try {
      const raw = localStorage.getItem('registraIpUsuario');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  
  export const getRol = () => getUsuario()?.rol || 'Creador';
  
  export const esModeradorOAdmin = () => {
    const rol = getRol();
    return rol === 'Moderador' || rol === 'Administrador';
  };
  
  export const esAdmin = () => getRol() === 'Administrador';