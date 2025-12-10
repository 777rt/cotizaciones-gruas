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
  template: `
    <div class="custom-calendar-header">
      <div class="header-selectors">
        <select class="month-selector" [value]="currentMonth" (change)="onMonthChange($event)">
          <option [value]="i" *ngFor="let month of months; let i = index">
            {{ month }}
          </option>
        </select>
        
        <select class="year-selector" [value]="currentYear" (change)="onYearChange($event)">
          <option [value]="year" *ngFor="let year of years">
            {{ year }}
          </option>
        </select>
      </div>
    </div>
  `,
  styles: [`
    .custom-calendar-header {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px 16px;
      background: white;
      border-bottom: 2px solid #e5e7eb;
    }

    .header-selectors {
      display: flex;
      gap: 16px;
      width: 100%;
      max-width: 400px;
    }

    .month-selector,
    .year-selector {
      background: white;
      border: 2px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 16px;
      color: #1f2937;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      outline: none;
      transition: all 0.2s ease;
      appearance: none;
      -webkit-appearance: none;
      -moz-appearance: none;
      background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231f2937' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 12px center;
      background-size: 18px;
      padding-right: 40px;
    }

    .month-selector {
      flex: 2;
      min-width: 140px;
    }

    .year-selector {
      flex: 1;
      min-width: 100px;
    }

    .month-selector:hover,
    .year-selector:hover {
      border-color: #9ca3af;
      background-color: #f9fafb;
    }

    .month-selector:focus,
    .year-selector:focus {
      border-color: #374151;
      background-color: #f9fafb;
      box-shadow: 0 0 0 3px rgba(31, 41, 55, 0.1);
    }

    .month-selector option,
    .year-selector option {
      background: white;
      color: #1f2937;
      padding: 10px;
    }
  `],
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
