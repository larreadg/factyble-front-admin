import { HttpErrorResponse } from '@angular/common/http';

// Mensaje legible de un error del back. Los 400 de validación traen el detalle en data.errores
// ({ campo, mensaje, ubicacion }); el resto, en message.
export function mensajeDeError(error: HttpErrorResponse, porDefecto = 'Ocurrió un error inesperado. Intenta nuevamente.'): string {
  const data = error.error?.data;
  const errores: Array<{ mensaje?: string }> = Array.isArray(data?.errores) ? data.errores : [];
  const mensajes = errores.map((item) => item.mensaje).filter(Boolean);

  if (mensajes.length > 0) {
    return mensajes.join(' ');
  }

  // Formato anterior del back: el array de express-validator directo en data.
  if (Array.isArray(data) && data.length > 0) {
    return data.map((item: { msg?: string }) => item.msg).filter(Boolean).join(' ');
  }

  return error.error?.message ?? porDefecto;
}
