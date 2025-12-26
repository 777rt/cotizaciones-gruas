
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
   selector: 'app-inventory-admin-layout',
   standalone: true,
   imports: [CommonModule, RouterOutlet, RouterModule],
   templateUrl: './inventory-admin-layout.component.html',
   styleUrls: ['./inventory-admin-layout.component.css']
})
export class InventoryAdminLayoutComponent { }
