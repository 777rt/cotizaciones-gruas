import { Component, ViewEncapsulation, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCalendar } from '@angular/material/datepicker';
import { DateAdapter } from '@angular/material/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-custom-calendar-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './custom-calendar-header.component.html',
  styleUrls: ['./custom-calendar-header.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class CustomCalendarHeaderComponent implements OnDestroy {
  private _destroyed = new Subject<void>();

  months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  years: number[] = [];
  currentMonth: number = 0;
  currentYear: number = 0;

  constructor(
    private _calendar: MatCalendar<Date>,
    private _dateAdapter: DateAdapter<Date>
  ) {
    const currentYear = new Date().getFullYear();
    for (let i = currentYear - 5; i <= currentYear + 5; i++) {
      this.years.push(i);
    }

    _calendar.stateChanges
      .pipe(takeUntil(this._destroyed))
      .subscribe(() => {
        const activeDate = this._calendar.activeDate;
        this.currentMonth = this._dateAdapter.getMonth(activeDate);
        this.currentYear = this._dateAdapter.getYear(activeDate);
      });
  }

  ngOnDestroy() {
    this._destroyed.next();
    this._destroyed.complete();
  }

  onMonthChange(event: Event): void {
    const month = parseInt((event.target as HTMLSelectElement).value);
    const newDate = this._dateAdapter.createDate(
      this.currentYear,
      month,
      this._dateAdapter.getDate(this._calendar.activeDate)
    );
    this._calendar.activeDate = newDate;
  }

  onYearChange(event: Event): void {
    const year = parseInt((event.target as HTMLSelectElement).value);
    const newDate = this._dateAdapter.createDate(
      year,
      this.currentMonth,
      this._dateAdapter.getDate(this._calendar.activeDate)
    );
    this._calendar.activeDate = newDate;
  }
}
