import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'rutFormat',
    standalone: true
})
export class RutFormatPipe implements PipeTransform {

    transform(value: string): string {
        if (!value) return '';

        // Limpiar el RUT de puntos y guiones existentes
        let rut = value.replace(/\./g, '').replace(/-/g, '');

        // Separar dígito verificador
        const dv = rut.slice(-1);
        let body = rut.slice(0, -1);

        // Formatear el cuerpo con puntos
        body = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

        return `${body}-${dv}`;
    }

}
