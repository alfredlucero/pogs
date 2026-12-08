import { Pipe, PipeTransform } from '@angular/core';
import { friendlyDate } from '../core/dates';

@Pipe({ name: 'friendlyDate' })
export class FriendlyDatePipe implements PipeTransform {
  transform(key: string | null | undefined): string {
    return key ? friendlyDate(key) : 'Someday';
  }
}
