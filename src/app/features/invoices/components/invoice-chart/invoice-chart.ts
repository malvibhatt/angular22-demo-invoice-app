import { Component, computed, input } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import type { ApexChart, ApexNonAxisChartSeries } from 'ng-apexcharts';
import { Invoice, InvoiceStatus } from '../../models/invoice.model';

const STATUS_ORDER: InvoiceStatus[] = ['draft', 'sent', 'paid', 'overdue', 'void'];

@Component({
  imports: [NgApexchartsModule],
  selector: 'app-invoice-chart',
  styleUrl: './invoice-chart.scss',
  templateUrl: './invoice-chart.html',
})
export class InvoiceChart {
  readonly invoices = input.required<Invoice[]>();

  readonly countsByStatus = computed(() => {
    const counts = new Map<InvoiceStatus, number>(STATUS_ORDER.map((s) => [s, 0]));
    for (const invoice of this.invoices()) {
      counts.set(invoice.status, (counts.get(invoice.status) ?? 0) + 1);
    }
    return [...counts];
  });

  readonly series = computed<ApexNonAxisChartSeries>(() =>
    this.countsByStatus().map(([, count]) => count),
  );

  readonly labels = computed(() => this.countsByStatus().map(([status]) => status));

  readonly chart: ApexChart = { type: 'donut', height: 320 };
}
