import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { mensajeDeError } from '../../core/http/errores';
import { EmpresaService } from '../../core/empresas/empresa.service';
import { CajaExternaResponse, EmpresaDetail } from '../../core/empresas/empresa.types';

type Establecimiento = EmpresaDetail['establecimientos'][number];

// Punto de expedición del CDC: 3 dígitos, 001 a 999.
const CODIGO_CAJA = /^(?!000)\d{3}$/;

/**
 * Estructura de una empresa en su página de edición: establecimientos con sus cajas y secuencias,
 * usuarios y certificados (solo lectura, el back no tiene endpoints para editarlos), y el alta de una
 * caja de emisión externa (POST /empresa/:id/caja-externa).
 */
@Component({
  selector: 'app-empresa-estructura',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    DividerModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TagModule,
  ],
  templateUrl: './empresa-estructura.component.html',
})
export class EmpresaEstructuraComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly empresaService = inject(EmpresaService);
  private readonly messageService = inject(MessageService);

  readonly empresa = input.required<EmpresaDetail>();
  readonly cajaCreada = output<void>();

  protected readonly dialogoVisible = signal(false);
  protected readonly creando = signal(false);
  protected readonly resultado = signal<CajaExternaResponse | null>(null);

  protected readonly establecimientoOptions = computed(() =>
    this.empresa().establecimientos.map((establecimiento) => ({
      label: `${establecimiento.codigo} · ${establecimiento.nombre}`,
      value: establecimiento.codigo,
    })),
  );

  protected readonly configuracionTexto = computed(() => {
    const resultado = this.resultado();
    return resultado ? JSON.stringify(resultado.configuracionDispositivo, null, 2) : '';
  });

  protected readonly cajaForm = this.formBuilder.nonNullable.group({
    establecimiento: ['', Validators.required],
    codigo: ['', [Validators.required, Validators.pattern(CODIGO_CAJA)]],
    nombre: ['', Validators.required],
  });

  protected abrirDialogo(): void {
    const primero = this.empresa().establecimientos[0];
    this.resultado.set(null);
    this.cajaForm.reset({
      establecimiento: primero?.codigo ?? '',
      codigo: primero ? this.siguienteCodigoLibre(primero) : '',
      nombre: '',
    });
    this.dialogoVisible.set(true);
  }

  // Al cambiar de establecimiento se sugiere el primer código de caja libre en ese establecimiento.
  protected onEstablecimientoChange(codigo: string): void {
    const establecimiento = this.empresa().establecimientos.find((item) => item.codigo === codigo);
    if (establecimiento) {
      this.cajaForm.controls.codigo.setValue(this.siguienteCodigoLibre(establecimiento));
    }
  }

  protected controlHasError(controlName: 'establecimiento' | 'codigo' | 'nombre'): boolean {
    const control = this.cajaForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected crearCaja(): void {
    this.cajaForm.markAllAsTouched();
    if (this.cajaForm.invalid) {
      return;
    }

    const { establecimiento, codigo, nombre } = this.cajaForm.getRawValue();
    this.creando.set(true);

    this.empresaService
      .crearCajaExterna(this.empresa().id, { establecimiento, codigo, nombre: nombre.trim() })
      .pipe(finalize(() => this.creando.set(false)))
      .subscribe({
        next: (resultado) => {
          this.resultado.set(resultado);
          this.cajaCreada.emit();
        },
        error: (error: HttpErrorResponse) => {
          this.messageService.add({
            severity: 'error',
            summary: 'No se pudo crear la caja',
            detail: mensajeDeError(error),
          });
        },
      });
  }

  protected copiarConfiguracion(): void {
    navigator.clipboard.writeText(this.configuracionTexto()).then(
      () => this.messageService.add({ severity: 'success', summary: 'Configuración copiada' }),
      () =>
        this.messageService.add({
          severity: 'warn',
          summary: 'No se pudo copiar',
          detail: 'Seleccioná el texto y copialo a mano.',
        }),
    );
  }

  protected certificadoSeverity(estado: string): 'success' | 'warn' | 'danger' | 'secondary' {
    switch (estado) {
      case 'VIGENTE':
        return 'success';
      case 'POR_VENCER':
        return 'warn';
      case 'VENCIDO':
      case 'REVOCADO':
        return 'danger';
      default:
        return 'secondary';
    }
  }

  private siguienteCodigoLibre(establecimiento: Establecimiento): string {
    const usados = new Set(establecimiento.cajas.map((caja) => Number(caja.codigo)));
    for (let numero = 1; numero <= 999; numero++) {
      if (!usados.has(numero)) {
        return String(numero).padStart(3, '0');
      }
    }
    return '';
  }
}
