export interface Empresa {
  id: number;
  ruc: string;
  nombre_empresa: string;
  email: string;
  telefono: string;
  ciudad: string;
  tipo_contribuyente: string;
  // Envío a SIFEN pausado (la emisión sigue; ver PUT sifenPausado).
  sifen_pausado: boolean;
  // Empresa inactiva: sus usuarios no pueden loguearse ni usar sus API keys (ver PUT activo).
  activo: boolean;
  mensaje_inactivacion: string | null;
  // Emite sin enviar a SIFEN (documentos en PRUEBA).
  modo_prueba: boolean;
  // Resuelve los RUC solo contra el padrón local, sin siConsRUC.
  consulta_ruc_solo_local: boolean;
  fecha_creacion: string;
  cantidadEstablecimientos: number;
  cantidadUsuarios: number;
  certificadoActivo: {
    estado: 'VIGENTE' | 'POR_VENCER' | 'VENCIDO' | 'REVOCADO';
    fecha_vencimiento: string;
  } | null;
}

export interface EmpresaPaginatedResponse {
  items: Empresa[];
  page: number;
  itemsPerPage: number;
  totalItems: number;
}

export type TipoContribuyente = 'FISICA' | 'JURIDICA';

export type TipoImpuesto = 'IVA' | 'ISC' | 'RENTA' | 'NINGUNO' | 'IVA_RENTA';

// Plantillas del KuDE (utils/plantillasPdf.js del back). Sin valor guardado se imprime FacturaBN.
export type PlantillaPdf = 'Factura' | 'FacturaBN' | 'Factura80mm' | 'Factura58mm';
export const PLANTILLA_PDF_DEFAULT: PlantillaPdf = 'FacturaBN';

export interface EmpresaCreateData {
  ruc: string;
  rucSinDv: string;
  digitoVerificador: string;
  nombreEmpresa: string;
  timbrado: string;
  direccion: string;
  vigenteDesde: string;
  telefono: string;
  email: string;
  ciudad: string;
  tipoContribuyente: TipoContribuyente;
  tipoImpuesto: TipoImpuesto;
  // De 1 a 9; la primera es la principal.
  actividadesEconomicas: ActividadEconomica[];
  codMoneda?: string;
  descMoneda?: string | null;
  csc: string;
  cscId: string;
}

export interface EmpresaCreateCaja {
  nombre: string;
  codigo: string;
}

export interface EmpresaCreateEstablecimiento {
  nombre: string;
  direccion: string;
  numeroCasa?: string | null;
  telefono?: string | null;
  codigo: string;
  codDistrito: string;
  codCiudad: string;
  codDepartamento: string;
  cajas: EmpresaCreateCaja[];
}

export interface EmpresaCreateUsuarioAdmin {
  nombres: string;
  apellidos: string;
  email: string;
  documento: string;
  telefono: string;
  password: string;
}

export interface EmpresaCreateCertificado {
  alias: string;
  clave: string;
}

export interface EmpresaCreatePayload {
  empresa: EmpresaCreateData;
  establecimientos: EmpresaCreateEstablecimiento[];
  usuarioAdmin: EmpresaCreateUsuarioAdmin;
  certificado: EmpresaCreateCertificado;
}

// Detalle de un error de validación del back: en toda respuesta de error viene en data.errores.
// Actividad económica del emisor (MT v150, gActEco): código y descripción.
export interface ActividadEconomica {
  codigo: string;
  descripcion: string;
}

export interface EmpresaValidationError {
  campo: string | null;
  mensaje: string;
  ubicacion: string | null;
}

export interface EmpresaUpdatePayload {
  ruc?: string;
  rucSinDv?: string;
  digitoVerificador?: string;
  nombreEmpresa?: string;
  timbrado?: string;
  direccion?: string;
  vigenteDesde?: string;
  // null borra el fin de vigencia del timbrado.
  vigenteHasta?: string | null;
  telefono?: string;
  email?: string;
  ciudad?: string;
  tipoContribuyente?: TipoContribuyente;
  tipoImpuesto?: TipoImpuesto;
  // Si viene, reemplaza la lista entera.
  actividadesEconomicas?: ActividadEconomica[];
  // Pausa (true) o reanuda (false) el envío a SIFEN de la empresa.
  sifenPausado?: boolean;
  // Activarlo exige que la empresa no tenga documentos reales (lo valida el back).
  modoPrueba?: boolean;
  consultaRucSoloLocal?: boolean;
  plantillaPdf?: PlantillaPdf;
  // Solo plantillas A4 (Factura/FacturaBN).
  duplicarDoc?: boolean;
  ajustarAltoPdf?: boolean;
  // #RRGGBB, solo plantilla Factura. null borra (vuelve al default).
  colorFondoPdf?: string | null;
  colorTextoPdf?: string | null;
  // Texto con saltos de línea y <b>/<i>/<u>. null borra (vuelve el texto de siempre).
  pieKude?: string | null;
  // Inactiva (false) o reactiva (true) la empresa: corta el login y las API keys de sus usuarios.
  activo?: boolean;
  // Lo ven los usuarios al intentar entrar. Hasta 500 caracteres; null lo borra (vuelve el genérico).
  mensajeInactivacion?: string | null;
  codMoneda?: string;
  descMoneda?: string | null;
  csc?: string;
  cscId?: string;
  certificado?: EmpresaCreateCertificado;
}

export interface EmpresaDetail {
  id: number;
  ruc: string;
  nombre_empresa: string;
  timbrado: string;
  direccion: string;
  vigente_desde: string;
  vigente_hasta: string | null;
  telefono: string;
  email: string;
  ciudad: string;
  logo: string | null;
  plantilla_pdf: PlantillaPdf | null;
  duplicar_doc: boolean;
  ajustar_alto_pdf: boolean;
  modo_prueba: boolean;
  consulta_ruc_solo_local: boolean;
  color_fondo_pdf: string | null;
  color_texto_pdf: string | null;
  pie_kude: string | null;
  ruc_sin_dv: string;
  digito_verificador: string;
  tipo_contribuyente: string;
  tipo_impuesto: string;
  // En orden: la primera es la principal.
  actividades_economicas: ActividadEconomica[];
  sifen_pausado: boolean;
  activo: boolean;
  mensaje_inactivacion: string | null;
  cod_moneda: string;
  desc_moneda: string | null;
  csc_id: string;
  fecha_creacion: string;
  establecimientos: Array<{
    id: number;
    nombre: string;
    direccion: string;
    numero_casa: string | null;
    telefono: string | null;
    codigo: string;
    cod_distrito: string;
    cod_ciudad: string;
    cod_departamento: string;
    cajas: Array<{
      id: number;
      nombre: string;
      codigo: string;
      // true: la numeración de facturas la lleva un dispositivo externo (emisión sin conexión).
      numeracion_factura_externa: boolean;
      secuencia_factura: { valor: number };
      secuencia_nota_credito: { valor: number };
      secuencia_recibo: { valor: number };
    }>;
  }>;
  usuarios: Array<{
    id: number;
    nombres: string;
    apellidos: string;
    email: string;
    documento: string;
    telefono: string;
  }>;
  certificados: Array<{
    id: number;
    alias: string;
    fecha_vencimiento: string;
    activo: boolean;
    estado: string;
  }>;
}

// POST /empresa/:id/caja-externa: una caja nueva cuya numeración de facturas lleva un dispositivo.
export interface CajaExternaPayload {
  // Código (3 dígitos) de un establecimiento existente de la empresa.
  establecimiento: string;
  // Punto de expedición del CDC: 3 dígitos, 001 a 999, no repetido en el establecimiento.
  codigo: string;
  nombre: string;
}

export interface CajaExternaResponse {
  caja: { id: number; nombre: string; codigo: string; numeracionFacturaExterna: boolean };
  // Lo que el dispositivo necesita para armar el CDC sin conexión; se muestra tal cual para copiarlo.
  configuracionDispositivo: Record<string, unknown>;
}
