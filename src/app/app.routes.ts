import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/cars'
  },
  {
    path: 'cars',
    loadChildren: () =>
      import('./cars/cars.routes')
        .then(m => m.CARS_ROUTES)
  }
];
