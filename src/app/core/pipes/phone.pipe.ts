import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'phone', standalone: true })
export class PhonePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    const digits = value.replace(/\D/g, '');
    let local = digits;
    if (digits.startsWith('00221') && digits.length === 14) local = digits.slice(5);
    else if (digits.startsWith('221') && digits.length === 12) local = digits.slice(3);
    if (local.length === 9) {
      return `+221 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7)}`;
    }
    return value;
  }
}
