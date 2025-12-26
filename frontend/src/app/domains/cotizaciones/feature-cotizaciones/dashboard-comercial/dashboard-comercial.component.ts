import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-dashboard-comercial',
  standalone: true,
  imports: [CommonModule, MatIconModule], // chart modules removed for simplicity first
  templateUrl: './dashboard-comercial.component.html',
  styleUrls: ['./dashboard-comercial.component.css']
})
export class DashboardComercialComponent {
}
